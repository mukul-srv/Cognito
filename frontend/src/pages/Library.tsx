import React, { useState } from 'react';

import Sidebar from '../components/Sidebar';
import MainContent from '../components/MainContent';
import KeyboardShortcuts from '../components/KeyboardShortcuts';
import ToastContainer from '../components/Toast';
import AppShellHeader from '../components/AppShellHeader';

const Library: React.FC = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="relative h-screen overflow-hidden bg-swiss-bg text-swiss-ink">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/35 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="relative z-10 flex h-screen gap-0">
        <div
          className={`
            fixed inset-y-0 left-0 z-40 transition-transform duration-300 ease-out md:relative md:inset-auto
            ${sidebarOpen ? 'translate-x-0' : '-translate-x-[110%] md:translate-x-0'}
          `}
        >
          <Sidebar
            onNavigate={() => setSidebarOpen(false)}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((current) => !current)}
          />
        </div>

        <main role="main" aria-label="Library workspace" className="relative flex min-w-0 flex-1 flex-col overflow-hidden border-l-2 border-swiss-ink bg-swiss-bg">
          <AppShellHeader
            subtitle="Your study workspace"
            active="library"
            onLogout={() => window.location.assign('/')}
            onOpenSidebar={() => setSidebarOpen(true)}
          />
          <KeyboardShortcuts onEscape={() => setSidebarOpen(false)} />
          <MainContent />
          <ToastContainer />
        </main>
      </div>
    </div>
  );
};

export default Library;
