import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../config';
import { useApiAuthHeaders } from '../auth/ApiAuthContext';
import { VideoRecommendation } from '../types';
import { useToast } from '../context/ToastContext';

const VideoRecommender: React.FC = () => {
  const getApiAuthHeaders = useApiAuthHeaders();
  const { prefilledTopic, setPrefilledTopic, videoRecommendations, setVideoRecommendations } = useApp();
  const { addToast } = useToast();
  const [topic, setTopic] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchedTopic, setSearchedTopic] = useState('');
  const [error, setError] = useState('');

  const handleSearch = useCallback(async (searchQuery: string) => {
    const query = searchQuery.trim();
    if (!query) return;
    if (query.length > 200) {
      const message = 'Keep the topic under 200 characters.';
      setError(message);
      addToast(message, 'warning');
      return;
    }
    setSearching(true);
    setError('');
    try {
      const res = await fetch(`${API_BASE_URL}/api/recommend`, {
        method: 'POST',
        headers: { ...(await getApiAuthHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic: query }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || `Could not find recommendations (${res.status}).`);
      if (!Array.isArray(data?.recommendations)) throw new Error('The recommender returned an invalid response.');
      setVideoRecommendations(data.recommendations as VideoRecommendation[]);
      setSearchedTopic(query);
    } catch (caught: unknown) {
      const message = caught instanceof Error ? caught.message : 'Could not find video recommendations.';
      setError(message);
      addToast(message, 'error');
    } finally {
      setSearching(false);
    }
  }, [addToast, getApiAuthHeaders, setVideoRecommendations]);

  useEffect(() => {
    if (!prefilledTopic) return;
    setTopic(prefilledTopic);
    void handleSearch(prefilledTopic);
    setPrefilledTopic('');
  }, [prefilledTopic, setPrefilledTopic, handleSearch]);

  return (
    <div className="library-tool-page library-recommender-page recommender-tool-page">
      <header className="tool-workspace-heading"><div><p className="tool-eyebrow">METHOD / GUIDED DISCOVERY</p><h2>Video Recommender</h2><p>Choose a subject and build a short path of lessons for your next study session.</p></div><span className="tool-heading-mark material-symbols-outlined" aria-hidden="true">play_lesson</span></header>
      <section className="recommender-search-panel" aria-label="Find recommended videos">
        <div className="recommender-search-copy"><span className="tool-eyebrow">START WITH A SUBJECT</span><label htmlFor="recommend-topic">What are you learning?</label><p>Search by topic, concept, or a question you want to understand. Your search is sent to YouTube.</p></div>
        <form className="recommender-search-form" onSubmit={(event) => { event.preventDefault(); void handleSearch(topic); }}>
          <span className="material-symbols-outlined" aria-hidden="true">search</span>
          <input id="recommend-topic" type="text" maxLength={200} value={topic} onChange={(event) => setTopic(event.target.value)} placeholder="e.g. neural networks" aria-label="Search topics" />
          <button type="submit" className="swiss-btn-primary" disabled={!topic.trim() || searching}>{searching ? <><span className="tool-spinner" />Searching</> : <>Find lessons <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></>}</button>
        </form>
        <div className="recommender-suggestions"><span>TRY A TOPIC</span><button type="button" onClick={() => { setTopic('machine learning fundamentals'); void handleSearch('machine learning fundamentals'); }}>Machine learning</button><button type="button" onClick={() => { setTopic('organic chemistry'); void handleSearch('organic chemistry'); }}>Organic chemistry</button></div>
        {error && <div className="tool-error-banner" role="alert"><span className="material-symbols-outlined" aria-hidden="true">error</span><p>{error}</p></div>}
      </section>

      <section className="recommender-results" aria-label="Video recommendations" aria-live="polite">
        <div className="recommender-results-heading"><div><p className="tool-eyebrow">YOUR STUDY PATH</p><h3>{videoRecommendations.length ? <>Lessons for <span>{searchedTopic || videoRecommendations[0]?.topic}</span></> : 'A clear path through the subject'}</h3></div><span>{String(videoRecommendations.reduce((count, item) => count + item.videos.length, 0)).padStart(2, '0')} VIDEOS</span></div>
        {searching && <div className="tool-loading-state"><span className="tool-spinner" /><p>Finding lessons for <strong>{topic}</strong></p></div>}
        {!searching && videoRecommendations.length === 0 && <div className="tool-empty-card recommender-empty-card"><span className="material-symbols-outlined" aria-hidden="true">video_library</span><div><h4>Build your first study path</h4><p>Enter a topic above to see recommended lessons grouped into a practical sequence.</p></div><span className="recommender-empty-index">01—03</span></div>}
        {!searching && videoRecommendations.length > 0 && <div className="recommender-path-list">{videoRecommendations.map((rec: VideoRecommendation, recIndex: number) => <article key={`${rec.topic}-${rec.subtopic}-${recIndex}`} className="recommender-path-step"><header><span className="recommender-step-number">{String(recIndex + 1).padStart(2, '0')}</span><div><p className="tool-eyebrow">{rec.topic}</p><h4>{rec.subtopic}</h4></div><span className="recommender-step-count">{String(rec.videos.length).padStart(2, '0')} LESSONS</span></header><div className="recommender-video-grid">{rec.videos.map((video, vidIndex) => <a key={`${video.url}-${vidIndex}`} href={video.url} target="_blank" rel="noopener noreferrer" className="recommender-video-card"><div className="recommender-thumbnail">{video.thumbnail ? <img src={video.thumbnail} alt="" loading="lazy" /> : <span className="material-symbols-outlined" aria-hidden="true">movie</span>}<span className="recommender-play material-symbols-outlined" aria-hidden="true">play_arrow</span></div><div className="recommender-video-copy"><h5>{video.title}</h5><p>{video.description}</p><span>WATCH LESSON <span className="material-symbols-outlined" aria-hidden="true">arrow_outward</span></span></div></a>)}</div></article>)}</div>}
      </section>
    </div>
  );
};

export default VideoRecommender;
