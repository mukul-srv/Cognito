import sys
import json
import os
import logging
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
from googleapiclient.discovery import build
from dotenv import load_dotenv

load_dotenv()
logging.basicConfig(stream=sys.stderr, level=logging.INFO)

DATA_PATH = os.path.join(os.path.dirname(__file__), 'ai.csv')
MAX_TOPIC_LENGTH = 200


def load_catalog():
    data = pd.read_csv(DATA_PATH)
    required_columns = {'Topic', 'Subtopic'}
    if not required_columns.issubset(data.columns):
        raise ValueError('Video catalog must include Topic and Subtopic columns.')
    data = data.dropna(subset=['Topic', 'Subtopic']).copy()
    data['Topic'] = data['Topic'].astype(str).str.strip()
    data['Subtopic'] = data['Subtopic'].astype(str).str.strip()
    data = data[(data['Topic'] != '') & (data['Subtopic'] != '')]
    if data.empty:
        raise ValueError('Video catalog contains no usable entries.')
    return data.reset_index(drop=True)


def search_youtube(youtube, query, max_results=3):
    response = youtube.search().list(q=query, part='snippet', type='video', maxResults=max_results).execute()
    videos = []
    for item in response.get('items', []):
        snippet = item.get('snippet', {})
        video_id = item.get('id', {}).get('videoId')
        if not video_id:
            continue
        thumbnails = snippet.get('thumbnails', {})
        thumbnail = thumbnails.get('medium') or thumbnails.get('default') or {}
        videos.append({
            'title': snippet.get('title', 'Untitled video'),
            'url': f'https://www.youtube.com/watch?v={video_id}',
            'thumbnail': thumbnail.get('url', ''),
            'description': snippet.get('description', ''),
        })
    return videos


def recommend(topic, data, youtube, top_n=5):
    vectorizer = TfidfVectorizer(stop_words='english')
    matrix = vectorizer.fit_transform(data['Subtopic'])
    vector = vectorizer.transform([topic])
    similarities = cosine_similarity(vector, matrix).flatten()
    indices = similarities.argsort()[::-1]
    recommendations = []
    for index in indices:
        if similarities[index] <= 0 or len(recommendations) >= top_n:
            break
        row = data.iloc[index]
        recommendations.append({
            'topic': row['Topic'],
            'subtopic': row['Subtopic'],
            'videos': search_youtube(youtube, row['Subtopic']),
        })
    return recommendations


def main():
    if len(sys.argv) != 2:
        raise ValueError('Expected one topic argument.')
    topic = sys.argv[1].strip()
    if not topic or len(topic) > MAX_TOPIC_LENGTH:
        raise ValueError(f'Topic must contain between 1 and {MAX_TOPIC_LENGTH} characters.')
    api_key = os.getenv('YOUTUBE_API_KEY')
    if not api_key:
        raise ValueError('YOUTUBE_API_KEY is not configured.')
    catalog = load_catalog()
    youtube = build('youtube', 'v3', developerKey=api_key, cache_discovery=False)
    print(json.dumps({'recommendations': recommend(topic, catalog, youtube)}, ensure_ascii=False))


if __name__ == '__main__':
    try:
        main()
    except Exception as error:
        logging.exception('Video recommendation failed')
        print(json.dumps({'error': str(error)}, ensure_ascii=False))
        sys.exit(1)
