import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import App from './App';
import { ClerkProvider, useAuth } from '@clerk/clerk-react';
import { DEMO_MODE } from './config/auth';
import { ApiAuthProvider } from './auth/ApiAuthContext';

const container = document.getElementById('root');

if (!container) {
  throw new Error('Root container not found');
}

const app = <StrictMode><App /></StrictMode>;
const publishableKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;

const ProductionApp: React.FC = () => {
  const { getToken, userId } = useAuth();
  return <ApiAuthProvider getToken={getToken} storageNamespace={userId || 'loading'}>{app}</ApiAuthProvider>;
};

if (DEMO_MODE) {
  createRoot(container).render(app);
} else if (publishableKey) {
  createRoot(container).render(
    <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
      <ProductionApp />
    </ClerkProvider>,
  );
} else {
  throw new Error('Production builds require VITE_CLERK_PUBLISHABLE_KEY.');
}
