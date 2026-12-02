import React from 'react';
import { Link } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { BookOpen, LayoutDashboard } from 'lucide-react';

interface WorkspaceSwitcherProps {
  active: 'dashboard' | 'library';
}

const WorkspaceSwitcher: React.FC<WorkspaceSwitcherProps> = ({ active }) => {
  const { setActiveTool } = useApp();
  return (
    <div
      className="workspace-switcher flex w-fit shrink-0 items-center"
      style={{ border: '2px solid #141414', borderRadius: 4, overflow: 'hidden' }}
    >
      <Link
        to="/dashboard"
        aria-current={active === 'dashboard' ? 'page' : undefined}
        onClick={() => setActiveTool('brainstorm')}
        className="block px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest transition-colors"
        style={{
          background: active === 'dashboard' ? '#141414' : '#FFFFFF',
          color: active === 'dashboard' ? '#FFFFFF' : '#5C5C58',
          borderRight: '2px solid #141414',
          letterSpacing: '0.08em',
        }}
      >
        <LayoutDashboard size={13} className="mr-2 inline" />
        Dashboard
      </Link>
      <Link
        to="/library"
        aria-current={active === 'library' ? 'page' : undefined}
        className="block px-5 py-2 font-mono text-xs font-bold uppercase tracking-widest transition-colors"
        style={{
          background: active === 'library' ? '#141414' : '#FFFFFF',
          color: active === 'library' ? '#FFFFFF' : '#5C5C58',
          letterSpacing: '0.08em',
        }}
      >
        <BookOpen size={13} className="mr-2 inline" />
        Library
      </Link>
    </div>
  );
};

export default WorkspaceSwitcher;
