import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { SignedIn, SignedOut } from '@clerk/clerk-react';
import { DEMO_MODE } from './config/auth';
import { ToastProvider } from './context/ToastContext';
import { AppProvider } from './context/AppContext';
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Library = lazy(() => import('./pages/Library'));
const FocusPopup = lazy(() => import('./pages/FocusPopup'));

const AuthenticatedLayout: React.FC = () => {
  const workspace = <ToastProvider><AppProvider><Outlet /></AppProvider></ToastProvider>;
  if (DEMO_MODE) return workspace;
  return <><SignedIn>{workspace}</SignedIn><SignedOut><Navigate to="/" replace /></SignedOut></>;
};

function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="grid min-h-screen place-items-center bg-swiss-bg text-sm text-swiss-muted" role="status">Loading Cognito…</div>}>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route element={<AuthenticatedLayout />}>
            <Route path="/dashboard" element={<Dashboard />} />
            <Route path="/library" element={<Library />} />
            <Route path="/focus-popup" element={<FocusPopup />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
