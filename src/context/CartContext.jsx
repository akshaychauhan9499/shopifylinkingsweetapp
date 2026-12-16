import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { useNavigate } from 'react-router';
import { createCartManager } from '@shared/shopify/index.js';
import { shop, storage } from '../shop.js';

const CartContext = createContext(null);
const manager = createCartManager({ shop, storage });

export function CartProvider({ children }) {
  // Re-render whenever the shared cart manager changes state.
  const state = useSyncExternalStore(manager.subscribe, manager.getState);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    manager.init();
  }, []);

  const showToast = useCallback((message, tone = 'ok') => setToast({ message, tone, id: Date.now() }), []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), 2800);
    return () => clearTimeout(t);
  }, [toast]);

  const value = useMemo(
    () => ({
      ...state,
      shop,
      count: state.cart?.totalQuantity || 0,
      drawerOpen,
      openDrawer: () => setDrawerOpen(true),
      closeDrawer: () => setDrawerOpen(false),
      toast,
      showToast,
      async addToCart(variantId, quantity, title) {
        try {
          await manager.add(variantId, quantity);
          showToast(`${title ? `${title} ` : ''}added to your box 🎉`);
          return true;
        } catch (e) {
          showToast(e.message, 'error');
          return false;
        }
      },
      async updateLine(lineId, quantity) {
        try {
          await manager.update(lineId, quantity);
        } catch (e) {
          showToast(e.message, 'error');
        }
      },
      async removeLine(lineId) {
        try {
          await manager.remove(lineId);
        } catch (e) {
          showToast(e.message, 'error');
        }
      },
      checkout() {
        setDrawerOpen(false);
        if (shop.checkoutMode === 'hosted' && state.cart?.checkoutUrl) {
          // Storefront API mode: Shopify hosts the checkout page.
          window.location.href = state.cart.checkoutUrl;
          return;
        }
        // Server / demo mode: our own checkout page with demo payments.
        navigate('/checkout');
      },
      /** Runs the demo payment and creates the order. Returns the order; throws with .fields on errors. */
      placeOrder: (details) => manager.placeOrder(details),
      refreshCart: manager.refresh,
      resetCart: manager.reset,
    }),
    [state, drawerOpen, toast, showToast, navigate],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export const useCart = () => useContext(CartContext);
