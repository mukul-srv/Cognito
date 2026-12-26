import { HttpError, cache, decodeEntities, enforceCaps, handler, requireKey, youtube } from './_lib/util.js';

export const POST = handler(async (body, request) => {
  const topic = typeof body?.topic === 'string' ? body.topic.trim() : '';
  if (!topic || topic.length > 200) throw new HttpError(400, 'Provide a topic between 1 and 200 characters.');
  const normalised = topic.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ');
  const key = `recommend:${normalised}`;
  let videos = await cache().get(key);
  if (!videos) {
    requireKey('YOUTUBE_API_KEY');
    await enforceCaps('recommend', request);
    const items = await youtube('search', { part: 'snippet', type: 'video', safeSearch: 'strict', videoEmbeddable: 'true', maxResults: '9', q: normalised });
    videos = items.filter((item) => item.id?.videoId).map((item) => ({
      title: decodeEntities(item.snippet.title),
      url: `https://www.youtube.com/watch?v=${item.id.videoId}`,
      thumbnail: item.snippet.thumbnails?.medium?.url || '',
      description: decodeEntities(item.snippet.description || item.snippet.channelTitle),
    }));
    await cache().set(key, videos, { ttl: 7 * 86_400 });
  }
  return { recommendations: videos.length ? [{ topic, subtopic: 'Top YouTube lessons', videos }] : [] };
});
