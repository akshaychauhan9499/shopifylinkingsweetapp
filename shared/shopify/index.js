// Shared storefront helpers for the Mithaas web demo.
// The web repository is self-contained: no sibling ../shared checkout is required.
export const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'title-ascending', label: 'Name: A–Z' },
  { value: 'price-ascending', label: 'Price: low to high' },
  { value: 'price-descending', label: 'Price: high to low' },
];

export const DEMO_PAYMENT_HINTS = {
  cardSuccess: '4242 4242 4242 4242',
  cardDecline: '4000 0000 0000 0002',
  upiSuccess: 'success@upi',
};

const money = (amount, currencyCode = 'INR') => ({ amount: Number(amount), currencyCode });
const image = (url) => url ? { url, altText: '' } : null;

const PRODUCTS = [
  { id: 'mithaas-kaju-katli', handle: 'kaju-katli', title: 'Kaju Katli', productType: 'Classic mithai', description: 'Delicate cashew fudge finished with a fine layer of edible silver leaf.', emoji: '💎', color: '#f5e7d1', price: 420, compareAtPrice: 480, variants: [{ id: 'gid://demo/ProductVariant/kaju-250', title: '250 g', price: 420, quantity: 24 }, { id: 'gid://demo/ProductVariant/kaju-500', title: '500 g', price: 800, quantity: 18 }] },
  { id: 'mithaas-motichoor-ladoo', handle: 'motichoor-ladoo', title: 'Motichoor Ladoo', productType: 'Festive favourite', description: 'Tiny golden boondi pearls brought together with fragrant ghee and cardamom.', emoji: '🟠', color: '#f7dfb1', price: 360, variants: [{ id: 'gid://demo/ProductVariant/ladoo-250', title: '250 g', price: 360, quantity: 16 }, { id: 'gid://demo/ProductVariant/ladoo-500', title: '500 g', price: 690, quantity: 12 }] },
  { id: 'mithaas-rasgulla', handle: 'rasgulla', title: 'Bengali Rasgulla', productType: 'Bengali special', description: 'Soft, spongy chenna dumplings soaked in a light sugar syrup.', emoji: '⚪', color: '#f2eee6', price: 280, variants: [{ id: 'gid://demo/ProductVariant/rasgulla-6', title: '6 pieces', price: 280, quantity: 20 }] },
  { id: 'mithaas-gulab-jamun', handle: 'gulab-jamun', title: 'Gulab Jamun', productType: 'Classic mithai', description: 'Slow-fried khoya dumplings soaked in a delicate rose and cardamom syrup.', emoji: '🟤', color: '#ead3c2', price: 320, variants: [{ id: 'gid://demo/ProductVariant/jamun-6', title: '6 pieces', price: 320, quantity: 15 }] },
  { id: 'mithaas-pista-barfi', handle: 'pista-barfi', title: 'Pista Barfi', productType: 'Premium selection', description: 'Creamy milk barfi finished with crushed pistachios.', emoji: '🟩', color: '#e2ead6', price: 390, variants: [{ id: 'gid://demo/ProductVariant/pista-250', title: '250 g', price: 390, quantity: 14 }] },
  { id: 'mithaas-gift-box', handle: 'celebration-gift-box', title: 'Celebration Gift Box', productType: 'Gifting', description: 'A curated assortment of much-loved Indian sweets, ready to share.', emoji: '🎁', color: '#f2dce4', price: 999, variants: [{ id: 'gid://demo/ProductVariant/gift-1', title: '1 box', price: 999, quantity: 10 }] },
  { id: 'mithaas-besan-ladoo', handle: 'besan-ladoo', title: 'Besan Ladoo', productType: 'Made with desi ghee', description: 'Roasted gram flour, ghee and a hint of cardamom in every bite.', emoji: '🟡', color: '#f5e5bb', price: 340, variants: [{ id: 'gid://demo/ProductVariant/besan-250', title: '250 g', price: 340, quantity: 19 }] },
  { id: 'mithaas-milk-cake', handle: 'milk-cake', title: 'Mathura Peda', productType: 'Traditional sweet', description: 'Rich, gently caramelised milk sweet with a soft grainy texture.', emoji: '🍮', color: '#eedbc5', price: 350, variants: [{ id: 'gid://demo/ProductVariant/peda-250', title: '250 g', price: 350, quantity: 11 }] },
].map((p) => {
  const variants = p.variants.map((v) => ({
    id: v.id, title: v.title, available: v.quantity > 0, quantity: v.quantity,
    price: money(v.price), compareAtPrice: null,
    selectedOptions: [{ name: 'Pack size', value: v.title }],
  }));
  const min = Math.min(...variants.map((v) => v.price.amount));
  return {
    ...p, descriptionHtml: '', image: image(null), images: [], available: variants.some((v) => v.available),
    price: money(min), compareAtPrice: p.compareAtPrice ? money(p.compareAtPrice) : null,
    options: [{ name: 'Pack size', values: variants.map((v) => v.title) }], variants,
  };
});

const COLLECTIONS = [
  { id: 'all', handle: '', title: 'All sweets', description: 'Explore the Mithaas collection.' },
  { id: 'classics', handle: 'classics', title: 'Classic Mithai', description: 'Timeless Indian favourites.' },
  { id: 'gifting', handle: 'gift-boxes', title: 'Gift Boxes', description: 'Sweet moments, beautifully packed.' },
  { id: 'festive', handle: 'festive', title: 'Festive Specials', description: 'Made for celebrations and sharing.' },
];

export function formatMoney(value) {
  const amount = typeof value === 'number' ? value : Number(value?.amount || 0);
  const currency = typeof value === 'object' && value?.currencyCode ? value.currencyCode : 'INR';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 }).format(amount);
}

export function findVariant(product, selected = {}) {
  if (!product) return null;
  return product.variants.find((v) => v.selectedOptions.every((o) => !selected[o.name] || selected[o.name] === o.value)) || null;
}
export function stockLabel(variant) {
  if (!variant || !variant.available || variant.quantity === 0) return 'Sold out';
  if (variant.quantity != null && variant.quantity <= 10) return `Only ${variant.quantity} left`;
  return 'In stock';
}

function clone(value) { return JSON.parse(JSON.stringify(value)); }
function makeCart(lines = []) {
  const totalQuantity = lines.reduce((n, l) => n + l.quantity, 0);
  const subtotal = lines.reduce((n, l) => n + l.lineTotal.amount, 0);
  return { id: 'demo-cart', lines, totalQuantity, subtotal: money(subtotal), total: money(subtotal), problems: [], checkoutUrl: null };
}

export function createShop(config = {}) {
  // Keep the mode explicit. Without a configured backend, this is a local demo storefront.
  const mode = config.apiUrl ? 'server' : 'demo';
  return {
    mode, checkoutMode: 'demo',
    async getCollections() { return clone(COLLECTIONS); },
    async getProducts({ search = '', collection = '', sort = 'featured', first = 100 } = {}) {
      let rows = PRODUCTS.filter((p) => {
        const q = search.toLowerCase();
        const matchesSearch = !q || `${p.title} ${p.productType} ${p.description}`.toLowerCase().includes(q);
        const matchesCollection = !collection ||
          (collection === 'gift-boxes' ? p.handle.includes('gift') :
           collection === 'classics' ? ['kaju-katli','gulab-jamun','besan-ladoo'].includes(p.handle) :
           collection === 'festive' ? ['motichoor-ladoo','celebration-gift-box'].includes(p.handle) : true);
        return matchesSearch && matchesCollection;
      });
      if (sort === 'title-ascending') rows.sort((a,b) => a.title.localeCompare(b.title));
      if (sort === 'price-ascending') rows.sort((a,b) => a.price.amount-b.price.amount);
      if (sort === 'price-descending') rows.sort((a,b) => b.price.amount-a.price.amount);
      return clone(rows.slice(0, first));
    },
    async getProduct(handle) { return clone(PRODUCTS.find((p) => p.handle === handle) || null); },
  };
}

export function createCartManager({ shop, storage }) {
  let state = { cart: makeCart(), loading: true, busy: false };
  const listeners = new Set();
  const getState = () => state;
  const subscribe = (fn) => { listeners.add(fn); return () => listeners.delete(fn); };
  const publish = (patch) => { state = { ...state, ...patch }; listeners.forEach((fn) => fn()); };
  const persist = async () => storage?.setItem?.('mithaas.cart', JSON.stringify(state.cart));
  const setLines = async (lines) => { publish({ cart: makeCart(lines) }); await persist(); };
  const productForVariant = (variantId) => {
    const product = PRODUCTS.find((p) => p.variants.some((v) => v.id === variantId));
    const variant = product?.variants.find((v) => v.id === variantId);
    if (!product || !variant) throw new Error('This item is no longer available.');
    return { product, variant };
  };
  return {
    getState, subscribe,
    async init() {
      try {
        const raw = await storage?.getItem?.('mithaas.cart');
        if (raw) {
          const saved = JSON.parse(raw);
          const valid = (saved.lines || []).filter((l) => PRODUCTS.some((p) => p.handle === l.product.handle));
          publish({ cart: makeCart(valid), loading: false });
        } else publish({ loading: false });
      } catch { publish({ loading: false }); }
    },
    async refresh() { return state.cart; },
    async add(variantId, quantity = 1) {
      const { product, variant } = productForVariant(variantId);
      if (!variant.available) throw new Error('This item is sold out.');
      const lines = clone(state.cart.lines);
      const current = lines.find((l) => l.variant.id === variantId);
      const nextQty = (current?.quantity || 0) + quantity;
      if (nextQty > variant.quantity) throw new Error('There is not enough stock for that quantity.');
      if (current) current.quantity = nextQty;
      else lines.push({ id: `line-${variantId}`, product: clone(product), variant: clone(variant), quantity, maxQuantity: variant.quantity, lineTotal: money(variant.price.amount * quantity) });
      lines.forEach((l) => { l.lineTotal = money(l.variant.price.amount * l.quantity); });
      await setLines(lines);
    },
    async update(lineId, quantity) {
      const lines = clone(state.cart.lines);
      const line = lines.find((l) => l.id === lineId);
      if (!line) return;
      if (quantity <= 0) return this.remove(lineId);
      if (quantity > (line.maxQuantity ?? 99)) throw new Error('Requested quantity is not available.');
      line.quantity = quantity; line.lineTotal = money(line.variant.price.amount * quantity);
      await setLines(lines);
    },
    async remove(lineId) { await setLines(state.cart.lines.filter((l) => l.id !== lineId)); },
    async reset() { await setLines([]); },
    async placeOrder({ customer, payment }) {
      const errors = {};
      if (!customer?.firstName?.trim()) errors.firstName = 'Enter your first name.';
      if (!/^\S+@\S+\.\S+$/.test(customer?.email || '')) errors.email = 'Enter a valid email address.';
      if (!/^\d{10}$/.test((customer?.phone || '').replace(/\D/g, '').slice(-10))) errors.phone = 'Enter a valid 10-digit mobile number.';
      if (!customer?.address1?.trim()) errors.address1 = 'Enter your delivery address.';
      if (!customer?.city?.trim()) errors.city = 'Enter your city.';
      if (!/^\d{6}$/.test(customer?.zip || '')) errors.zip = 'Enter a valid 6-digit PIN code.';
      if (payment?.method === 'card') {
        if ((payment.cardNumber || '').replace(/\D/g, '') !== '4242424242424242') errors.cardNumber = 'Use the demo success card shown above.';
        if (!/^\d{2}\/\d{2}$/.test(payment.expiry || '')) errors.expiry = 'Enter expiry as MM/YY.';
        if ((payment.cvc || '').length < 3) errors.cvc = 'Enter a 3 or 4 digit CVC.';
      }
      if (payment?.method === 'upi' && payment.upiId !== DEMO_PAYMENT_HINTS.upiSuccess) errors.upiId = 'Use the demo UPI ID shown above.';
      if (Object.keys(errors).length) { const e = new Error('Please check the highlighted fields.'); e.fields = errors; throw e; }
      if (!state.cart.lines.length) throw new Error('Your cart is empty.');
      const order = { id: `MTH-${Date.now().toString().slice(-8)}`, name: customer.firstName + (customer.lastName ? ` ${customer.lastName}` : ''), email: customer.email, source: 'Mithaas demo storefront', paymentLabel: payment.method.toUpperCase(), financialStatus: payment.method === 'cod' ? 'PENDING' : 'PAID', lines: clone(state.cart.lines), total: clone(state.cart.total), sessionToken: `demo-${Date.now()}` };
      await this.reset();
      return order;
    },
  };
}

export function createAccountManager() {
  let state = { supported: false, loading: false, signedIn: false, profile: null };
  const listeners = new Set();
  const emit = () => listeners.forEach((fn) => fn());
  return {
    getState: () => state,
    subscribe(fn) { listeners.add(fn); return () => listeners.delete(fn); },
    async init() {},
    async login() { throw new Error('Customer accounts are not enabled in demo mode.'); },
    async register() { throw new Error('Customer accounts are not enabled in demo mode.'); },
    async logout() {},
    async refresh() {},
    async updateProfile() {},
    async getOrders() { return []; },
    signInWithToken() {},
  };
}
