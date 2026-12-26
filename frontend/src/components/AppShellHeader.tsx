import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import WorkspaceSwitcher from './WorkspaceSwitcher';
import { Home, LogOut, Menu, Timer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { useClerk } from '@clerk/clerk-react';
import { DEMO_MODE } from '../config/auth';

const ProductionLogout: React.FC = () => {
  const { signOut } = useClerk();
  return <button onClick={() => signOut({ redirectUrl: '/' })} className="swiss-btn-muted flex items-center gap-2 px-3 py-2" aria-label="Log out"><LogOut size={14} /><span className="hidden sm:inline">Logout</span></button>;
};

interface AppShellHeaderProps {
  subtitle: string;
  active: 'dashboard' | 'library';
  onLogout: () => void;
  onOpenSidebar?: () => void;
}

const AppShellHeader: React.FC<AppShellHeaderProps> = ({
  subtitle,
  active,
  onLogout,
  onOpenSidebar,
}) => {
  const { setActiveTool } = useApp();
  const navigate = useNavigate();
  return (
    <header
      style={{ borderBottom: '2px solid #141414' }}
      className="app-shell-header relative z-40 shrink-0 bg-white px-4 py-3 md:px-8"
    >
      <div className="mx-auto flex w-full max-w-[1380px] items-center gap-3 md:gap-5">
        {/* Left: hamburger (mobile) + wordmark */}
        <div className="flex items-center gap-3">
          {onOpenSidebar && (
            <button
              aria-label="Open sidebar menu"
              className="rounded p-1.5 text-swiss-muted transition-colors hover:bg-swiss-bg hover:text-swiss-ink md:hidden"
              onClick={onOpenSidebar}
            >
              <Menu size={20} />
            </button>
          )}
          <Link to="/dashboard" className="min-w-0">
            <p
              className="font-black tracking-tight text-swiss-ink"
              style={{ fontSize: 20, letterSpacing: '-0.045em' }}
            >
              Cognito
            </p>
            <p
              className="mono-label truncate"
              style={{ color: '#5C5C58' }}
            >
              {subtitle}
            </p>
          </Link>
        </div>

        {/* Center: workspace switcher (desktop) */}
        <div className="min-w-0 flex-1 overflow-x-auto">
          <WorkspaceSwitcher active={active} />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            onClick={() => {
              setActiveTool('focus-flow');
              if (active === 'dashboard') navigate('/library');
            }}
            className="swiss-btn-muted flex items-center gap-2 px-3 py-2"
            aria-label="Open focus timer"
          >
            <Timer size={14} /> <span className="hidden sm:inline">Focus</span>
          </button>
          {DEMO_MODE ? <button
            onClick={onLogout}
            className="swiss-btn-muted flex items-center gap-2 px-3 py-2"
            aria-label="Back to home"
          >
            <Home size={14} /> <span className="hidden sm:inline">Home</span>
          </button> : <ProductionLogout />}
        </div>
      </div>
    </header>
  );
};

export default AppShellHeader;
