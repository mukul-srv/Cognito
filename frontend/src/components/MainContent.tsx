import React, { lazy, Suspense, useState } from 'react';
import { useApp } from '../context/AppContext';
import type { ToolType } from '../types';
import { STUDY_TOOLS, type StudyTool } from '../data/studyTools';
import { ArrowUpRight, X } from 'lucide-react';

const ChatInterface = lazy(() => import('./ChatInterface'));
const FileAnalyzer = lazy(() => import('./FileAnalyzer'));
const VideoRecommender = lazy(() => import('./VideoRecommender'));
const VideoSummarizer = lazy(() => import('./VideoSummarizer'));
const FocusFlow = lazy(() => import('./FocusFlow'));
const LibrarySync = lazy(() => import('./LibrarySync'));

const TOOL_DESCRIPTIONS: Record<ToolType, string> = {
  brainstorm: 'Think through a question, connect ideas, and turn rough notes into a plan.',
  'focus-flow': 'Set an intention, choose a rhythm, and make room for focused work.',
  analyzer: 'Find patterns in your results and see which topics deserve another look.',
  'video-recommender': 'Follow a topic into a short list of lessons worth your time.',
  summarizer: 'Turn a lecture into clear takeaways you can revisit later.',
  'library-sync': 'Keep a portable copy of your notes, sessions, and study history.',
};

interface ToolInfoPanelProps {
  active: StudyTool;
  savedCount: number;
  overlay?: boolean;
  onClose?: () => void;
}

const ToolInfoPanel: React.FC<ToolInfoPanelProps> = ({ active, savedCount, overlay = false, onClose }) => (
  <aside key={active.tool} className={`library-tool-info-panel ${overlay ? 'is-overlay' : ''}`} aria-label={`${active.label} information`}>
    {overlay && onClose && <button type="button" className="library-info-close" aria-label="Close tool details" onClick={onClose}><X size={17} /></button>}
    <div className="library-info-identity">
      <div className="library-info-topline"><span>STUDY INDEX</span><span>{active.number} / 06</span></div>
      <div className="library-info-number" aria-hidden="true"><span>{active.number}</span><i /></div>
      <p className="library-info-kicker">CURRENT METHOD <span>/</span> TOOL {active.number}</p>
      <h1>{active.label}</h1>
      <p className="library-info-description">{TOOL_DESCRIPTIONS[active.tool]}</p>
      <div className="library-info-direction" aria-hidden="true"><span>OPEN WORKSPACE</span><ArrowUpRight size={14} /></div>
    </div>
    <div className="library-info-bottom">
      <span className="library-info-stat-label">IN YOUR INDEX</span>
      <strong>{String(savedCount).padStart(2, '0')}</strong>
      <span>{savedCount === 1 ? 'saved item' : 'saved items'}</span>
    </div>
  </aside>
);

const MainContent: React.FC = () => {
  const { activeTool, setActiveTool, messages, focusSessions, analysisResults, videoRecommendations, videoSummaries } = useApp();
  const [infoOpen, setInfoOpen] = useState(false);
  const active = STUDY_TOOLS.find(({ tool }) => tool === activeTool) ?? STUDY_TOOLS[0];
  const savedCountByTool: Record<ToolType, number> = {
    brainstorm: messages.filter((message) => message.id !== 'welcome').length,
    'focus-flow': focusSessions.length,
    analyzer: analysisResults.length,
    'video-recommender': videoRecommendations.reduce((count, item) => count + item.videos.length, 0),
    summarizer: videoSummaries.length,
    'library-sync': messages.filter((message) => message.id !== 'welcome').length + focusSessions.length + analysisResults.length + videoRecommendations.reduce((count, item) => count + item.videos.length, 0) + videoSummaries.length,
  };

  const renderContent = () => {
    switch (activeTool) {
      case 'brainstorm': return <ChatInterface />;
      case 'focus-flow': return <FocusFlow />;
      case 'analyzer': return <FileAnalyzer />;
      case 'video-recommender': return <VideoRecommender />;
      case 'summarizer': return <VideoSummarizer />;
      case 'library-sync': return <LibrarySync />;
      default: return <ChatInterface />;
    }
  };

  return (
    <div className="library-workspace flex min-h-0 min-w-0 flex-1 overflow-hidden bg-swiss-bg">
      <div className="library-tool-content flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden">
        <nav className="library-mobile-index" aria-label="Study tools">
          {STUDY_TOOLS.map(({ tool, number, label }) => (
            <button key={tool} type="button" aria-pressed={activeTool === tool} className={activeTool === tool ? 'is-active' : ''} onClick={() => setActiveTool(tool)}>
              <span>{number}</span>{label}
            </button>
          ))}
        </nav>
        <div key={activeTool} className="library-tool-stage min-h-0 flex-1 animate-fadeIn">
          <div className="library-stage-canvas">
            <div className="library-stage-register" aria-hidden="true">
              <span>WORKSPACE</span>
              <strong>{active.number}</strong>
              <i />
            </div>
            <div className="library-stage-caption" aria-hidden="true">
              <span>SELECTED FROM THE INDEX</span>
              <span>WORK IN PROGRESS / SAVED LOCALLY</span>
            </div>
            <Suspense fallback={<div className="grid min-h-[300px] place-items-center text-sm text-swiss-muted" role="status">Loading study tool…</div>}>
              {renderContent()}
            </Suspense>
          </div>
        </div>
      </div>

      <ToolInfoPanel key={active.tool} active={active} savedCount={savedCountByTool[active.tool]} />

      <div className={`library-tool-info-compact ${infoOpen ? 'is-open' : ''}`}>
        <button type="button" className="library-info-compact-trigger" aria-label={`Show ${active.label} details`} aria-expanded={infoOpen} onClick={() => setInfoOpen((open) => !open)}>
          <strong>{active.number}</strong><span>{active.label}</span>
        </button>
        {infoOpen && <>
          <button type="button" className="library-info-backdrop" aria-label="Close tool details" onClick={() => setInfoOpen(false)} />
          <ToolInfoPanel active={active} savedCount={savedCountByTool[active.tool]} overlay onClose={() => setInfoOpen(false)} />
        </>}
      </div>
    </div>
  );
};

export default MainContent;
