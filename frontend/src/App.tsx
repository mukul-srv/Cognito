import React from 'react';
import { BrowserRouter, Outlet, Route, Routes } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { AppProvider } from './context/AppContext';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import Library from './pages/Library';
import FocusPopup from './pages/FocusPopup';

const AuthenticatedLayout: React.FC = () => (
  <ToastProvider><AppProvider><Outlet /></AppProvider></ToastProvider>
);

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<AuthenticatedLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/library" element={<Library />} />
          <Route path="/focus-popup" element={<FocusPopup />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
