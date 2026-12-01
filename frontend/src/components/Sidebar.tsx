import React from 'react';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { useClerk } from '@clerk/clerk-react';
import { DEMO_MODE } from '../config/auth';
import { ToolType } from '../types';
import {
  MessageSquare,
  Timer,
  FileText,
  Youtube,
  Film,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  LogOut,
} from 'lucide-react';

const NAV_ITEMS: { tool: ToolType; icon: React.ReactNode; label: string; num: string }[] = [
  { tool: 'brainstorm',         num: '01', icon: <MessageSquare size={16} />, label: 'AI Brainstorm' },
  { tool: 'focus-flow',         num: '02', icon: <Timer size={16} />,         label: 'Focus Flow' },
  { tool: 'analyzer',           num: '03', icon: <FileText size={16} />,      label: 'File Analyzer' },
  { tool: 'video-recommender',  num: '04', icon: <Youtube size={16} />,       label: 'Video Recommender' },
  { tool: 'summarizer',         num: '05', icon: <Film size={16} />,          label: 'Video Summarizer' },
  { tool: 'library-sync',       num: '06', icon: <RefreshCw size={16} />,     label: 'Backup & Restore' },
];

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
  const { activeTool, setActiveTool } = useApp();
  const navigate = useNavigate();

  const handleToolChange = (tool: ToolType) => {
    setActiveTool(tool);
    onNavigate?.();
  };

  return (
    <nav
      role="navigation"
      aria-label="Main Navigation"
      className="flex h-full flex-col bg-white transition-[width] duration-200"
      style={{
        width: collapsed ? 68 : 232,
        flexShrink: 0,
        borderRight: '2px solid #141414',
      }}
    >
      {/* Collapse toggle */}
      <div
        className="flex items-center justify-between px-4 py-4"
        style={{ borderBottom: '2px solid #141414' }}
      >
        {!collapsed && (
          <span
            className="mono-label"
            style={{ color: '#5C5C58', letterSpacing: '0.1em' }}
          >
            Tools
          </span>
        )}
        {onToggleCollapse && (
          <button
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            onClick={onToggleCollapse}
            className="rounded p-1 text-swiss-muted transition-colors hover:bg-swiss-bg hover:text-swiss-ink"
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        )}
      </div>

      {/* Nav items */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        {NAV_ITEMS.map(({ tool, icon, label, num }) => {
          const isActive = activeTool === tool;
          return (
            <button
              key={tool}
              aria-label={label}
              title={collapsed ? label : undefined}
              onClick={() => handleToolChange(tool)}
              className={`flex min-h-12 w-full items-center gap-3 py-3 text-left transition-colors hover:bg-swiss-bg ${collapsed ? 'justify-center px-0' : 'px-4'}`}
              style={{
                background: isActive ? '#141414' : 'transparent',
                color: isActive ? '#FFFFFF' : '#5C5C58',
                borderBottom: '1px solid #D4D3CD',
                textAlign: 'left',
              }}
            >
              {!collapsed && <span
                className="font-mono text-xs font-bold leading-none flex-shrink-0"
                style={{
                  color: isActive ? '#DF3821' : '#5C5C58',
                  width: 20,
                  letterSpacing: '0.04em',
                }}
              >
                {num}
              </span>}
              {!collapsed && (
                <>
                  <span className="flex-shrink-0">{icon}</span>
                  <span className="min-w-0 text-[13px] font-semibold leading-tight tracking-tight">
                    {label}
                  </span>
                </>
              )}
              {collapsed && (
                <span className="flex-shrink-0">{icon}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Logout at bottom */}
      {DEMO_MODE ? <button
        onClick={() => navigate('/')}
        className="flex w-full items-center gap-3 px-4 py-4 text-swiss-muted transition-colors hover:bg-swiss-bg hover:text-swiss-ink"
        style={{ borderTop: '2px solid #141414' }}
        aria-label="Log out"
      >
        <LogOut size={16} className="flex-shrink-0" />
        {!collapsed && (
          <span className="text-[13px] font-semibold uppercase tracking-widest">
            Logout
          </span>
        )}
      </button> : <ProductionLogout collapsed={collapsed} />}
    </nav>
  );
};

export default Sidebar;
