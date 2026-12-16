import { createContext, useContext, useEffect, useMemo, useSyncExternalStore } from 'react';
import { createAccountManager } from '@shared/shopify/index.js';
import { shop, storage } from '../shop.js';

const AccountContext = createContext(null);
const manager = createAccountManager({ shop, storage });

export function AccountProvider({ children }) {
  const state = useSyncExternalStore(manager.subscribe, manager.getState);
  useEffect(() => {
    manager.init();
  }, []);
  const value = useMemo(
    () => ({
      ...state,
      login: manager.login,
      register: manager.register,
      logout: manager.logout,
      refresh: manager.refresh,
      updateProfile: manager.updateProfile,
      getOrders: manager.getOrders,
      signInWithToken: manager.signInWithToken,
    }),
    [state],
  );
  return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}

export const useAccount = () => useContext(AccountContext);
