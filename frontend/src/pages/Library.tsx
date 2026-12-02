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
    <div className="library-page-shell relative h-screen overflow-hidden text-swiss-ink">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/35 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="library-page-layout relative z-10 flex h-screen gap-0">
        <div className={`library-sidebar-shell ${sidebarOpen ? 'is-open' : ''}`}>
          <Sidebar
            onNavigate={() => setSidebarOpen(false)}
            collapsed={sidebarCollapsed}
            onToggleCollapse={() => setSidebarCollapsed((current) => !current)}
          />
        </div>

        <main role="main" aria-label="Library workspace" className="library-main-shell relative flex min-w-0 flex-1 flex-col overflow-hidden border-l-2 border-swiss-ink bg-swiss-bg">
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
