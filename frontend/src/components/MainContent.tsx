import React, { lazy, Suspense } from 'react';
import { useApp } from '../context/AppContext';

const ChatInterface = lazy(() => import('./ChatInterface'));
const FileAnalyzer = lazy(() => import('./FileAnalyzer'));
const VideoRecommender = lazy(() => import('./VideoRecommender'));
const VideoSummarizer = lazy(() => import('./VideoSummarizer'));
const FocusFlow = lazy(() => import('./FocusFlow'));
const LibrarySync = lazy(() => import('./LibrarySync'));

const MainContent: React.FC = () => {
  const { activeTool } = useApp();
  const toolMeta: Record<string, { number: string; title: string; description: string }> = {
    brainstorm: { number: '01', title: 'AI Brainstorm', description: 'Think through coursework with a focused study partner.' },
    'focus-flow': { number: '02', title: 'Focus Flow', description: 'Set a clear intention and protect time for deep work.' },
    analyzer: { number: '03', title: 'File Analyzer', description: 'Turn performance data into useful next steps.' },
    'video-recommender': { number: '04', title: 'Video Recommender', description: 'Find lessons for the topics you want to strengthen.' },
    summarizer: { number: '05', title: 'Video Summarizer', description: 'Keep lecture takeaways ready for review.' },
    'library-sync': { number: '06', title: 'Backup & Restore', description: 'Export or restore your saved study work.' },
  };
  const meta = toolMeta[activeTool] ?? toolMeta.brainstorm;

  const renderContent = () => {
    switch (activeTool) {
      case 'brainstorm':
        return <ChatInterface />;
      case 'focus-flow':
        return <FocusFlow />;
      case 'analyzer':
        return <FileAnalyzer />;
      case 'video-recommender':
        return <VideoRecommender />;
      case 'summarizer':
        return <VideoSummarizer />;
      case 'library-sync':
        return <LibrarySync />;
      default:
        return <ChatInterface />;
    }
  };

  return (
    <div className="library-workspace flex min-h-0 flex-1 flex-col overflow-hidden bg-swiss-bg">
      <div className="flex shrink-0 items-end justify-between gap-4 border-b-2 border-swiss-ink bg-white px-5 py-4 md:px-8">
        <div className="min-w-0"><p className="mono-label text-swiss-red">{meta.number} / STUDY TOOLS</p><h1 className="mt-1 text-xl font-bold tracking-tight text-swiss-ink">{meta.title}</h1><p className="mt-1 text-sm text-swiss-muted">{meta.description}</p></div>
        <span className="hidden shrink-0 font-mono text-xs text-swiss-muted sm:block">COGNITO INDEX</span>
      </div>
      <div key={activeTool} className="min-h-0 flex-1 overflow-hidden animate-fadeIn">
        <Suspense fallback={<div className="grid h-full place-items-center text-sm text-swiss-muted" role="status">Loading study tool…</div>}>
          {renderContent()}
        </Suspense>
      </div>
    </div>
  );
};

export default MainContent;
