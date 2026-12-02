import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import AppShellHeader from '../components/AppShellHeader';
import { ArrowRight, BookOpen, Brain, FileText, Film, Timer } from 'lucide-react';
import type { ToolType } from '../types';

const Dashboard: React.FC = () => {
  const { messages, analysisResults, videoRecommendations, videoSummaries, focusSessions, setActiveTool } = useApp();
  const navigate = useNavigate();
  const openTool = (tool: ToolType) => {
    setActiveTool(tool);
    navigate('/library');
  };
  const metrics = useMemo(() => {
    const recommendedVideos = videoRecommendations.reduce((total, item) => total + item.videos.length, 0);
    return [
      { label: 'Tutor messages', value: Math.max(messages.length - 1, 0), detail: 'Across your saved study conversations', icon: <Brain size={18} /> },
      { label: 'CSV analyses', value: analysisResults.length, detail: 'Performance reports in your workspace', icon: <FileText size={18} /> },
      { label: 'Video lessons', value: recommendedVideos, detail: 'Recommended from your study topics', icon: <Film size={18} /> },
      { label: 'Focus sessions', value: focusSessions.length, detail: 'Completed sessions saved in your library', icon: <Timer size={18} /> },
    ];
  }, [analysisResults.length, focusSessions.length, messages.length, videoRecommendations]);

  return (
    <div className="dashboard-page-shell flex h-screen flex-col overflow-hidden text-swiss-ink">
      <AppShellHeader subtitle="Your study overview" active="dashboard" onLogout={() => window.location.assign('/')} />
      <main className="min-h-0 flex-1 overflow-y-auto dashboard-main">
        <div className="dashboard-layout mx-auto max-w-[1380px] px-5 py-6 md:px-8 md:py-8">
          <section className="dashboard-hero grid border-2 border-swiss-ink bg-white lg:grid-cols-[1.35fr_0.65fr]">
            <div className="dashboard-hero-copy flex flex-col items-start justify-center border-b-2 border-swiss-ink p-6 md:p-10 lg:border-b-0 lg:border-r-2">
              <p className="mono-label text-swiss-red">00 / Today’s study index</p>
              <h1 className="mt-4 max-w-[15ch] text-4xl font-extrabold leading-[0.98] tracking-[-0.045em] md:text-6xl">
                Your learning, in one clear view.
              </h1>
              <p className="mt-5 max-w-[55ch] text-base leading-7 text-swiss-muted">Pick up where you left off across your tutor, analysis, video notes, and focus sessions.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link to="/library" className="swiss-btn-primary inline-flex items-center gap-2 px-5 py-3">Open study workspace <ArrowRight size={14} /></Link>
                <button onClick={() => openTool('focus-flow')} className="swiss-btn inline-flex items-center gap-2 px-5 py-3"><Timer size={14} /> Start a focus session</button>
              </div>
            </div>
            <div className="dashboard-map flex flex-col justify-between gap-8 bg-swiss-bg p-6 md:p-8">
              <div>
                <p className="mono-label">Workspace map</p>
                <p className="mt-4 text-2xl font-bold tracking-tight">One place for the whole study loop.</p>
              </div>
              <div className="space-y-0 font-mono text-xs">
                {[['01', 'Ask', 'AI tutor'], ['02', 'Diagnose', 'CSV analysis'], ['03', 'Review', 'Videos + summaries'], ['04', 'Focus', 'Timed sessions']].map(([num, name, detail]) => (
                  <div key={num} className="flex items-center gap-3 border-t border-swiss-rule py-3"><span className="text-swiss-red">{num}</span><strong className="font-sans text-sm">{name}</strong><span className="ml-auto text-right text-swiss-muted">{detail}</span></div>
                ))}
              </div>
              <Link to="/library" className="inline-flex items-center gap-2 text-sm font-bold underline decoration-swiss-red decoration-2 underline-offset-4"><BookOpen size={15} /> Browse the library workspace</Link>
            </div>
          </section>

          <section aria-label="Study activity" className="dashboard-metrics mt-6 grid border-2 border-swiss-ink bg-white sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric, index) => (
              <article key={metric.label} className={`border-b border-swiss-rule p-5 md:p-6 xl:border-b-0 ${index % 2 === 0 ? 'sm:border-r' : ''} ${index < metrics.length - 1 ? 'xl:border-r' : ''}`}>
                <div className="flex items-center justify-between"><span className="text-swiss-red">{metric.icon}</span><span className="mono-label">{metric.label}</span></div>
                <p className="mt-5 font-mono text-4xl font-bold tracking-tight">{metric.value}</p>
                <p className="mt-2 text-sm leading-5 text-swiss-muted">{metric.detail}</p>
              </article>
            ))}
          </section>

          <section className="dashboard-lower mt-6 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <article className="border-2 border-swiss-ink bg-white">
              <div className="flex items-center justify-between gap-4 border-b-2 border-swiss-ink bg-swiss-bg px-5 py-4"><div><p className="mono-label">Continue learning</p><h2 className="mt-1 text-xl font-bold tracking-tight">Choose your next step</h2></div><span className="font-mono text-xs text-swiss-muted">06 TOOLS</span></div>
              <div className="grid sm:grid-cols-2">
                {[
                  { label: 'AI Brainstorm', desc: 'Work through a question with your tutor.', icon: <Brain size={18} />, tool: 'brainstorm' as const },
                  { label: 'File Analyzer', desc: 'Find the topics that need more practice.', icon: <FileText size={18} />, tool: 'analyzer' as const },
                  { label: 'Video Recommender', desc: 'Find a lesson for your next review.', icon: <Film size={18} />, tool: 'video-recommender' as const },
                  { label: 'Video Summarizer', desc: 'Keep the key ideas from a lecture.', icon: <BookOpen size={18} />, tool: 'summarizer' as const },
                  { label: 'Focus Flow', desc: 'Set an intention and begin a timed session.', icon: <Timer size={18} />, tool: 'focus-flow' as const },
                  { label: 'Backup & Restore', desc: 'Export or restore your study index.', icon: <ArrowRight size={18} />, tool: 'library-sync' as const },
                ].map((item) => <button key={item.label} onClick={() => openTool(item.tool)} className="dashboard-tool-action group flex min-h-28 items-start gap-4 border-b border-swiss-rule p-5 text-left transition-colors hover:bg-swiss-bg sm:even:border-l"><span className="mt-0.5 text-swiss-red">{item.icon}</span><span><strong className="block text-sm">{item.label}</strong><span className="mt-1 block text-sm leading-5 text-swiss-muted">{item.desc}</span></span><ArrowRight size={15} className="dashboard-tool-action-arrow ml-auto shrink-0" /></button>)}
              </div>
            </article>
            <article className="border-2 border-swiss-ink bg-white">
              <div className="border-b-2 border-swiss-ink bg-swiss-bg px-5 py-4"><p className="mono-label">Saved study material</p><h2 className="mt-1 text-xl font-bold tracking-tight">Your recent work</h2></div>
              <div className="divide-y divide-swiss-rule">
                {[
                  { label: 'Tutor messages', value: Math.max(messages.length - 1, 0), tool: 'brainstorm' as const },
                  { label: 'Video summaries', value: videoSummaries.length, tool: 'summarizer' as const },
                  { label: 'Focus rounds', value: focusSessions.length, tool: 'focus-flow' as const },
                  { label: 'File analyses', value: analysisResults.length, tool: 'analyzer' as const },
                ].map((item) => <button key={item.label} onClick={() => openTool(item.tool)} className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-swiss-bg"><span><strong className="block text-sm">{item.label}</strong><span className="mono-label mt-1 block">Open in library</span></span><span className="font-mono text-2xl font-bold">{item.value}</span></button>)}
                <Link to="/library" className="flex items-center justify-between px-5 py-4 text-sm font-bold hover:bg-swiss-bg">View all tools <ArrowRight size={15} className="text-swiss-red" /></Link>
              </div>
            </article>
          </section>
        </div>
      </main>
    </div>
  );
};

export default Dashboard;
