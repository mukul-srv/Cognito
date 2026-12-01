import React, { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { SignedIn, SignedOut } from '@clerk/clerk-react';
import { DEMO_MODE } from './config/auth';
import { ToastProvider } from './context/ToastContext';
import { AppProvider } from './context/AppContext';
import CognitoLoader from './components/CognitoLoader';
import StudyMotifLayer from './components/StudyMotifLayer';
const LandingPage = lazy(() => import('./pages/LandingPage'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Library = lazy(() => import('./pages/Library'));
const FocusPopup = lazy(() => import('./pages/FocusPopup'));

const PageEntrance: React.FC<React.PropsWithChildren> = ({ children }) => {
  const { pathname } = useLocation();
  return <div key={pathname} className="page-entrance">{children}</div>;
};

const AuthenticatedLayout: React.FC = () => {
  const workspace = <ToastProvider><AppProvider><Outlet /></AppProvider></ToastProvider>;
  if (DEMO_MODE) return workspace;
  return <><SignedIn>{workspace}</SignedIn><SignedOut><Navigate to="/" replace /></SignedOut></>;
};

function App() {
  return (
    <BrowserRouter>
      <div className="cognito-app-shell">
        <StudyMotifLayer />
        <div className="cognito-app-content">
          <Suspense fallback={<CognitoLoader />}>
            <Routes>
              <Route path="/" element={<PageEntrance><LandingPage /></PageEntrance>} />
              <Route element={<AuthenticatedLayout />}>
                <Route path="/dashboard" element={<PageEntrance><Dashboard /></PageEntrance>} />
                <Route path="/library" element={<PageEntrance><Library /></PageEntrance>} />
                <Route path="/focus-popup" element={<PageEntrance><FocusPopup /></PageEntrance>} />
              </Route>
            </Routes>
          </Suspense>
        </div>
      </div>
    </BrowserRouter>
  );
}

export default App;
