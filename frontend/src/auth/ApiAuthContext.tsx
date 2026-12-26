import { DEMO_MODE } from '../config/auth';
import React, { createContext, useCallback, useContext } from 'react';

type ApiAuthContextValue = {
  getToken: () => Promise<string | null>;
  storageNamespace?: string;
};

const ApiAuthContext = createContext<ApiAuthContextValue | null>(null);

export const ApiAuthProvider: React.FC<React.PropsWithChildren<ApiAuthContextValue>> = ({ getToken, storageNamespace, children }) => (
  <ApiAuthContext.Provider value={{ getToken, storageNamespace }}>{children}</ApiAuthContext.Provider>
);

export const useApiAuthHeaders = () => {
  const auth = useContext(ApiAuthContext);

  return useCallback(async (): Promise<Record<string, string>> => {
    if (DEMO_MODE) return {};
    if (!auth) throw new Error('Authentication is unavailable. Please sign in again.');

    const token = await auth.getToken();
    if (!token) throw new Error('Your session has expired. Please sign in again.');
    return { Authorization: `Bearer ${token}` };
  }, [auth]);
};

export const useApiStorageNamespace = () => useContext(ApiAuthContext)?.storageNamespace || 'demo';
