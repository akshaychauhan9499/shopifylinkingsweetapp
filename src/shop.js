// Creates the one Shopify client the whole web app uses.
import { createShop } from '@shared/shopify/index.js';

// Async wrapper around localStorage (same shape as React Native's AsyncStorage).
export const storage = {
  getItem: async (k) => {
    try { return localStorage.getItem(k); } catch { return null; }
  },
  setItem: async (k, v) => {
    try { localStorage.setItem(k, v); } catch { /* private mode */ }
  },
  removeItem: async (k) => {
    try { localStorage.removeItem(k); } catch { /* private mode */ }
  },
};

export const shop = createShop({
  apiUrl: import.meta.env.VITE_API_URL,
  domain: import.meta.env.VITE_SHOPIFY_STORE_DOMAIN,
  token: import.meta.env.VITE_SHOPIFY_STOREFRONT_TOKEN,
  apiVersion: import.meta.env.VITE_SHOPIFY_API_VERSION || '2026-10',
  storage,
});
