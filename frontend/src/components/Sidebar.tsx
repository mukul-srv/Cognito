import React from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { useClerk } from '@clerk/clerk-react';
import { DEMO_MODE } from '../config/auth';
import { ChevronLeft, ChevronRight, LogOut } from 'lucide-react';
import { STUDY_TOOLS } from '../data/studyTools';
import type { ToolType } from '../types';

const ProductionLogout: React.FC<{ collapsed: boolean }> = ({ collapsed }) => {
  const { signOut } = useClerk();
  return <button onClick={() => signOut({ redirectUrl: '/' })} className="flex min-h-11 w-full items-center gap-3 px-4 py-4 text-swiss-muted transition-colors hover:bg-swiss-bg hover:text-swiss-ink" style={{ borderTop: '2px solid #141414' }} aria-label="Log out"><LogOut size={16} className="flex-shrink-0" />{!collapsed && <span className="text-[13px] font-semibold uppercase tracking-widest">Log out</span>}</button>;
};

interface SidebarProps {
  onNavigate?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onNavigate, collapsed = false, onToggleCollapse }) => {
  const { activeTool, setActiveTool, messages, focusSessions, analysisResults, videoRecommendations, videoSummaries } = useApp();
  const navigate = useNavigate();
  const savedCount = messages.filter((message) => message.id !== 'welcome').length + focusSessions.length + analysisResults.length + videoRecommendations.reduce((count, item) => count + item.videos.length, 0) + videoSummaries.length;

  const handleToolChange = (tool: ToolType) => {
    setActiveTool(tool);
    onNavigate?.();
  };

  return (
    <nav
      role="navigation"
      aria-label="Main Navigation"
      className={`library-sidebar flex h-full flex-col bg-white transition-[width] duration-200 ${collapsed ? 'is-collapsed' : ''}`}
      style={{
        width: collapsed ? 72 : 256,
        flexShrink: 0,
        borderRight: '2px solid #141414',
      }}
    >
      <div className="library-sidebar-heading">
        {!collapsed && <div><p className="mono-label text-swiss-red">COGNITO / INDEX</p><h2>Study tools</h2></div>}
        {onToggleCollapse && (
          <button
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onToggleCollapse}
            className="library-sidebar-toggle"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
      </div>

      {/* Nav items */}
      <div className="library-tool-list">
        {STUDY_TOOLS.map(({ tool, icon: Icon, label, number, description }) => {
          const isActive = activeTool === tool;
          return (
            <button
              key={tool}
              aria-label={label}
              aria-pressed={isActive}
              title={collapsed ? label : undefined}
              onClick={() => handleToolChange(tool)}
              className={`library-tool-item ${isActive ? 'is-active' : ''} ${collapsed ? 'is-icon-only' : ''}`}
            >
              <span className="library-tool-number">{number}</span>
              <span className="library-tool-icon"><Icon size={16} /></span>
              {!collapsed && <span className="library-tool-copy"><span className="library-tool-name">{label}</span><span className="library-tool-description">{description}</span></span>}
              {isActive && !collapsed && <span className="library-tool-marker" aria-hidden="true" />}
            </button>
          );
        })}
      </div>

      {!collapsed && <div className="library-sidebar-note"><span className="library-sidebar-note-mark">{String(savedCount).padStart(2, '0')}</span><span><strong>{DEMO_MODE ? 'Local study index' : 'Your study index'}</strong><small>{savedCount === 1 ? '1 saved item' : `${savedCount} saved items`} · {DEMO_MODE ? 'stored in this browser' : 'stored in your browser'}</small></span></div>}
      <div className="library-sidebar-logout">{DEMO_MODE ? <button onClick={() => navigate('/')} className="library-logout-button" aria-label="Back to home"><LogOut size={16} />{!collapsed && <span>Back to home</span>}</button> : <ProductionLogout collapsed={collapsed} />}</div>
    </nav>
  );
};

export default Sidebar;
