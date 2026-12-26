import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  if (mode === 'production') {
    const env = loadEnv(mode, process.cwd(), '');
    const missing = ['VITE_API_BASE_URL', 'VITE_CLERK_PUBLISHABLE_KEY'].filter((key) => !env[key]?.trim());
    // Neither set = public no-login build; only one set is a broken self-host build.
    if (missing.length === 1) throw new Error(`Missing production build settings: ${missing.join(', ')}`);
  }

  return {
    plugins: [react()],
    optimizeDeps: {
      exclude: ['lucide-react'],
    },
  };
});
