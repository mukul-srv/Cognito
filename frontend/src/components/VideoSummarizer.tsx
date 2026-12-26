import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../config';
import { useApiAuthHeaders } from '../auth/ApiAuthContext';
import { useToast } from '../context/ToastContext';
import { VideoSummary } from '../types';

const VideoSummarizer: React.FC = () => {
  const getApiAuthHeaders = useApiAuthHeaders();
  const { videoSummaries, addVideoSummary } = useApp();
  const [videoUrl, setVideoUrl] = useState('');
  const [summarizing, setSummarizing] = useState(false);
  const [error, setError] = useState('');
  const { addToast } = useToast();

  const getYoutubeVideoId = (url: string): string | null => {
    try {
      const parsed = new URL(url.trim());
      const host = parsed.hostname.toLowerCase();
      const candidate = host === 'youtu.be'
        ? parsed.pathname.slice(1).split('/')[0]
        : ['youtube.com', 'www.youtube.com', 'm.youtube.com'].includes(host) && parsed.pathname === '/watch'
          ? parsed.searchParams.get('v')
          : null;
      return candidate && /^[A-Za-z0-9_-]{11}$/.test(candidate) ? candidate : null;
    } catch {
      return null;
    }
  };

  const handleSummarize = async () => {
    const normalizedUrl = videoUrl.trim();
    const videoId = getYoutubeVideoId(normalizedUrl);
    if (!videoId) {
      const msg = 'Please enter a valid YouTube video URL (e.g. youtube.com/watch?v=... or youtu.be/...)';
      setError(msg);
      addToast(msg, 'warning');
      return;
    }
    setError('');
    setSummarizing(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/summarize`, {
        method: 'POST',
        headers: { ...(await getApiAuthHeaders()), 'Content-Type': 'application/json' },
        body: JSON.stringify({ videoUrl: normalizedUrl }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => null);
        throw new Error(errorData?.error || 'Failed to summarize.');
      }

      const data = await res.json();
      if (!data.summary) {
        throw new Error('Summary is missing in the response.');
      }
      addVideoSummary(normalizedUrl, data.title || videoId, data.summary);
      setVideoUrl('');
      addToast('Summary generated successfully!', 'success');
    } catch (err: unknown) {
      console.error(err);
      const msg = err instanceof Error ? err.message : 'Failed to summarize. Please try again.';
      setError(msg);
      addToast(msg, 'error');
    } finally {
      setSummarizing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleSummarize();
  };

  return (
    <div className="library-tool-page library-summarizer-page summarizer-tool-page">
      <header className="tool-workspace-heading"><div><p className="tool-eyebrow">METHOD / LECTURE NOTES</p><h2>Video Summarizer</h2><p>Turn a long video into key ideas you can review and keep in your index.</p></div><span className="tool-heading-mark material-symbols-outlined" aria-hidden="true">subtitles</span></header>
      <section className="summarizer-input-panel" aria-label="Summarize a YouTube video">
        <div className="summarizer-input-copy"><span className="tool-eyebrow">PASTE A VIDEO LINK</span><h3>Keep the ideas. Skip the rewind.</h3><p>Paste a YouTube URL to create a study summary with its core concepts. The link is sent to Google Gemini.</p></div>
        <div className="summarizer-url-row"><span className="material-symbols-outlined" aria-hidden="true">link</span><input type="url" value={videoUrl} aria-label="YouTube video URL" placeholder="https://youtube.com/watch?v=…" onChange={(event) => { setVideoUrl(event.target.value); setError(''); }} onKeyDown={handleKeyDown} /><button type="button" className="swiss-btn-primary" aria-label={summarizing ? 'Summarizing video' : 'Start video summarization'} onClick={handleSummarize} disabled={!videoUrl.trim() || summarizing}>{summarizing ? <><span className="tool-spinner" />Processing</> : <>Create notes <span className="material-symbols-outlined" aria-hidden="true">arrow_forward</span></>}</button></div>
        {error && <div className="tool-error-banner" role="alert"><span className="material-symbols-outlined" aria-hidden="true">error</span><p>{error}</p></div>}
        {summarizing && <div className="summarizer-progress"><span className="summarizer-progress-line" /><span>Preparing the video notes. This can take 30–60 seconds.</span></div>}
      </section>
      <section className="summarizer-results" aria-label="Saved video summaries" aria-live="polite">
        <div className="summarizer-results-heading"><div><p className="tool-eyebrow">SAVED IN YOUR INDEX</p><h3>Lecture notes <span>{String(videoSummaries.length).padStart(2, '0')}</span></h3></div></div>
        {videoSummaries.length === 0 && !summarizing && <div className="tool-empty-card summarizer-empty-card"><span className="material-symbols-outlined" aria-hidden="true">auto_stories</span><div><h4>Your notes will appear here</h4><p>Add a YouTube video to keep its summary and concepts close at hand.</p></div><span className="summarizer-empty-rule" /> </div>}
        {videoSummaries.length > 0 && <div className="summarizer-note-list">{[...videoSummaries].reverse().map((summary: VideoSummary, index) => {
          const videoId = getYoutubeVideoId(summary.videoUrl);
          return <article key={summary.id} className="summarizer-note-card"><header><span className="summarizer-note-index">{String(videoSummaries.length - index).padStart(2, '0')}</span>{videoId && <a className="summarizer-thumbnail" href={summary.videoUrl} target="_blank" rel="noopener noreferrer" aria-label={`Open ${summary.videoTitle || 'video'} on YouTube`}><img src={`https://img.youtube.com/vi/${videoId}/hqdefault.jpg`} alt="" loading="lazy" /><span className="material-symbols-outlined" aria-hidden="true">play_arrow</span></a>}<div className="summarizer-note-meta"><p className="tool-eyebrow">VIDEO SUMMARY</p><h4>{summary.videoTitle || 'Video Summary'}</h4><time>{summary.timestamp.toLocaleString()}</time><a href={summary.videoUrl} target="_blank" rel="noopener noreferrer">Open original video <span className="material-symbols-outlined" aria-hidden="true">arrow_outward</span></a></div></header><div className="summarizer-insights"><div className="summarizer-insights-heading"><span className="material-symbols-outlined" aria-hidden="true">subject</span><h5>Core insights</h5></div><div className="markdown whitespace-pre-wrap">{summary.summary}</div></div></article>;
        })}</div>}
      </section>
    </div>
  );
};

export default VideoSummarizer;
