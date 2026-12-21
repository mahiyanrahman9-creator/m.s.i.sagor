import { ArrowDownRight, ArrowRight, Check, MessageCircle, Search, PlayCircle } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminPanel } from './components/AdminPanel';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutModal } from './components/CheckoutModal';
import { HeroPortal } from './components/HeroPortal';
import { Navbar } from './components/Navbar';
import { OrdersDrawer } from './components/OrdersDrawer';
import { ProductCard } from './components/ProductCard';
import { ProductDetailModal } from './components/ProductDetailModal';
import { ProductVisual } from './components/ProductVisual';
import {
  CATEGORIES,
  PRODUCTS,
  STORE_INFO,
  formatBDT,
} from './data/products';
import type { CartItem, OrderRecord, Product, ProductCategory, StoreSettings } from './types';

const CART_STORAGE_KEY = 'msi_sagor_cart_v1';
const ORDERS_STORAGE_KEY = 'msi_sagor_orders_v1';

type SortOption = 'featured' | 'price-asc' | 'price-desc';

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function isAdminPath(pathname: string): boolean {
  return pathname === '/admin' || pathname.startsWith('/admin/');
}

export default function App() {
  const [routeIsAdmin, setRouteIsAdmin] = useState<boolean>(() =>
    typeof window !== 'undefined' ? isAdminPath(window.location.pathname) : false
  );
  const [showPortal, setShowPortal] = useState<boolean>(() =>
    typeof window !== 'undefined' ? !isAdminPath(window.location.pathname) : true
  );

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [settings, setSettings] = useState<StoreSettings>({
    name: STORE_INFO.name,
    whatsappDisplay: STORE_INFO.whatsappDisplay,
    whatsappNumber: STORE_INFO.whatsappNumber,
    merchantNumber: STORE_INFO.merchantNumber,
    location: STORE_INFO.location,
    freeShippingThreshold: STORE_INFO.freeShippingThreshold,
    dhakaShippingFee: STORE_INFO.dhakaShippingFee,
    outsideShippingFee: STORE_INFO.outsideShippingFee,
  });

  const [selectedCategory, setSelectedCategory] = useState<'All' | ProductCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const [cart, setCart] = useState<CartItem[]>(() => loadJson<CartItem[]>(CART_STORAGE_KEY, []));
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    loadJson<OrderRecord[]>(ORDERS_STORAGE_KEY, [])
  );

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [activeProduct, setActiveProduct] = useState<{ product: Product; variantId: string } | null>(
    null
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const catalogRef = useRef<HTMLElement | null>(null);

  const fetchStoreData = useCallback(async () => {
    try {
      const res = await fetch('/api/products');
      if (!res.ok) return;
      const data = (await res.json()) as { products?: Product[]; settings?: StoreSettings };
      if (Array.isArray(data.products) && data.products.length > 0) {
        setProducts(data.products);
      }
      if (data.settings) {
        setSettings(data.settings);
      }
    } catch {
      // keep fallback catalog visible if server is unreachable during initial render
    }
  }, []);

  useEffect(() => {
    void fetchStoreData();
  }, [fetchStoreData]);

  useEffect(() => {
    const handlePopState = () => {
      const admin = isAdminPath(window.location.pathname);
      setRouteIsAdmin(admin);
      if (admin) setShowPortal(false);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigateTo = (path: string) => {
    if (window.location.pathname !== path) {
      window.history.pushState({}, '', path);
    }
    const admin = isAdminPath(path);
    setRouteIsAdmin(admin);
    if (admin) {
      setShowPortal(false);
    } else {
      setShowPortal(false);
      void fetchStoreData();
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
    } catch {
      // ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(null), 2600);
  };

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matches = products.filter((product) => {
      if (selectedCategory !== 'All' && product.category !== selectedCategory) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.summary.toLowerCase().includes(query) ||
        product.sku.toLowerCase().includes(query)
      );
    });

    if (sortBy === 'price-asc') {
      return [...matches].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return [...matches].sort((a, b) => b.price - a.price);
    }
    return [...matches].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
  }, [products, selectedCategory, searchQuery, sortBy]);

  if (routeIsAdmin) {
    return (
      <AdminPanel
        onNavigateHome={() => navigateTo('/')}
        onStoreDataChanged={() => void fetchStoreData()}
      />
    );
  }

  const scrollToCatalog = () => {
    catalogRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectCategory = (category: 'All' | ProductCategory) => {
    setSelectedCategory(category);
    setIsOrdersOpen(false);
    scrollToCatalog();
  };

  const handleAddToCart = (
    product: Product,
    variantId: string,
    quantity = 1,
    openCheckout = false
  ) => {
    if (product.availability === 'Out of Stock') return;
    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variantId === variantId
      );
      if (idx >= 0) {
        return prev.map((item, i) =>
          i === idx ? { ...item, quantity: Math.min(20, item.quantity + quantity) } : item
        );
      }
      return [...prev, { productId: product.id, variantId, quantity }];
    });

    if (openCheckout) {
      setIsCheckoutOpen(true);
    } else {
      const variantLabel = product.variants.find((v) => v.id === variantId)?.label ?? '';
      showToast(`Added ${product.name}${variantLabel ? ` (${variantLabel})` : ''} to cart`);
    }
  };

  const handleUpdateQuantity = (productId: string, variantId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId && item.variantId === variantId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, variantId: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const handleOrderPlaced = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    setCart([]);
  };

  const activeNav = isOrdersOpen
    ? 'Orders'
    : selectedCategory === 'All'
    ? 'Featured'
    : selectedCategory;

  const whatsappDirectUrl = `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(
    `Hello ${settings.name}, I would like to inquire about available gadgets and delivery.`
  )}`;

  const flagshipProduct = products.find((p) => p.featured) ?? products[0];
  const flagshipVariant = flagshipProduct?.variants[2] ?? flagshipProduct?.variants[0];

  return (
    <div className="min-h-screen bg-white text-[#0C1322]">
      {/* Full-Screen Animated Hero Entry Portal */}
      {showPortal && <HeroPortal onEnter={() => setShowPortal(false)} />}

      {/* Main Storefront */}
      <div className={showPortal ? 'pointer-events-none select-none' : ''} aria-hidden={showPortal}>
        <Navbar
          activeNav={activeNav}
          cartCount={cartCount}
          onSelectCategory={handleSelectCategory}
          onOpenOrders={() => setIsOrdersOpen(true)}
          onOpenCart={() => setIsCartOpen(true)}
        />

        <main>
          {/* Section 1: Storefront Campaign Hero (Balanced 2-Column Split) */}
          <section className="border-b border-[#E2E8F2] bg-[#F7F9FC]">
            <div className="mx-auto grid max-w-[1280px] grid-cols-1 items-stretch gap-10 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:gap-12 lg:py-20">
              <div className="flex flex-col justify-center lg:col-span-6">
                <p className="text-xs font-medium text-[#4B586E]">
                  <span>{settings.name}</span>
                  <span className="mx-2 text-[#94A3B8]" aria-hidden="true">·</span>
                  <span>{settings.location}</span>
                  <span className="mx-2 text-[#94A3B8]" aria-hidden="true">·</span>
                  <span>Official Sealed Stock</span>
                </p>

                <h1 className="mt-4 font-display text-[clamp(2.25rem,4.2vw,3.75rem)] leading-[1.07] font-bold tracking-[-0.025em] text-[#0C1322]">
                  Flagship gadgets built for everyday precision.
                </h1>

                <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-[#4B586E]">
                  Shop curated studio headphones, titanium wearables, high-wattage GaN chargers, and CNC workspace tools. Express courier delivery across Bangladesh with bKash, Nagad, card, or cash on delivery.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  <button
                    type="button"
                    onClick={scrollToCatalog}
                    className="inline-flex h-12 items-center gap-2.5 rounded-lg bg-[#0B63CE] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#084EA6] whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Explore Collection</span>
                    <ArrowDownRight className="h-4 w-4" />
                  </button>

                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-12 items-center gap-2 rounded-lg border border-[#D4DEEC] bg-white px-5 text-sm font-semibold text-[#0C1322] transition-colors hover:border-[#0B63CE] hover:text-[#0B63CE] whitespace-nowrap shrink-0"
                  >
                    <MessageCircle className="h-4 w-4 text-[#0B63CE]" />
                    <span className="font-mono text-xs tabular-nums sm:text-sm">
                      {settings.whatsappDisplay}
                    </span>
                  </a>
                </div>
              </div>

              {/* Right: Flagship Studio Showcase with Subtle Portal Motion Backdrop */}
              {flagshipProduct && (
                <div className="relative flex flex-col justify-between overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white lg:col-span-6">
                  <div className="relative flex-1 min-h-[280px] overflow-hidden">
                    <video
                      src={STORE_INFO.heroVideoUrl}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20"
                    />
                    <ProductVisual
                      type={flagshipProduct.visualType}
                      accentHex={flagshipVariant?.swatch}
                      className="relative z-10 h-full w-full !bg-transparent"
                    />
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E2E8F2] bg-white/95 px-6 py-4 backdrop-blur-xs">
                    <div>
                      <p className="text-xs text-[#5B677B]">Featured Release</p>
                      <p className="font-display text-sm font-semibold text-[#0C1322]">
                        {flagshipProduct.name}
                      </p>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#0C1322]">
                        {formatBDT(flagshipProduct.price)}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setActiveProduct({
                            product: flagshipProduct,
                            variantId: flagshipVariant?.id ?? flagshipProduct.variants[0].id,
                          })
                        }
                        className="inline-flex h-9 items-center gap-1.5 rounded-md bg-[#0C1322] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#0B63CE] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <span>View</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Section 2: Catalog Filter Toolbar & Uniform 3-Column Product Grid */}
          <section
            ref={catalogRef}
            id="catalog"
            className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20"
          >
            <div className="flex flex-col gap-6 border-b border-[#E2E8F2] pb-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold tracking-tight text-[#0C1322] sm:text-3xl">
                    {selectedCategory === 'All' ? 'Curated Gadgets' : selectedCategory}
                  </h2>
                  <p className="mt-1 text-sm text-[#4B586E]">
                    Showing <span className="font-mono tabular-nums">{filteredProducts.length}</span>{' '}
                    available {filteredProducts.length === 1 ? 'item' : 'items'}
                  </p>
                </div>

                <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row sm:items-center">
                  <div className="relative flex-1 sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search gadgets or SKU..."
                      aria-label="Search gadgets"
                      className="h-10 w-full rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] pr-3 pl-9 text-sm text-[#0C1322] placeholder:text-[#7B879B] focus:border-[#0B63CE] focus:bg-white focus:outline-none"
                    />
                  </div>

                  <select
                    aria-label="Sort products"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortOption)}
                    className="h-10 rounded-lg border border-[#DCE4F0] bg-white px-3 text-sm font-medium text-[#334155] focus:border-[#0B63CE] focus:outline-none cursor-pointer"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="price-asc">Price: Low to High</option>
                    <option value="price-desc">Price: High to Low</option>
                  </select>
                </div>
              </div>

              {/* Interactive Category Filter Segmented Control */}
              <div className="flex items-center gap-1 overflow-x-auto pb-1">
                <div className="inline-flex items-center gap-1 rounded-lg bg-[#F3F6FA] p-1">
                  {CATEGORIES.map((category) => {
                    const isActive = selectedCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        onClick={() => setSelectedCategory(category)}
                        className={`rounded-md px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isActive
                            ? 'bg-white text-[#0C1322] shadow-xs'
                            : 'text-[#5B677B] hover:text-[#0C1322]'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center">
                <p className="font-display text-lg font-semibold text-[#0C1322]">
                  No matching gadgets found
                </p>
                <p className="mt-1.5 text-sm text-[#4B586E]">
                  Try clearing your search or switching to another category.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedCategory('All');
                    setSearchQuery('');
                  }}
                  className="mt-5 inline-flex h-10 items-center justify-center rounded-lg border border-[#DCE4F0] px-4 text-xs font-semibold text-[#0C1322] hover:border-[#0B63CE] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onSelect={(selected, variantId) =>
                      setActiveProduct({ product: selected, variantId })
                    }
                    onQuickAdd={(selected, variantId) =>
                      handleAddToCart(selected, variantId, 1, false)
                    }
                  />
                ))}
              </div>
            )}
          </section>

          {/* Section 3: Business Assurance & Direct WhatsApp Concierge */}
          <section className="border-t border-[#E2E8F2] bg-[#F7F9FC]">
            <div className="mx-auto max-w-[1280px] px-5 py-16 sm:px-8 lg:py-20">
              <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
                <div className="border-t border-[#D4DEEC] pt-6">
                  <h3 className="font-display text-base font-semibold text-[#0C1322]">
                    01. Verified Authentic Stock
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B586E]">
                    Every device ships factory-sealed with serial number verification and official replacement warranty coverage up to 12 months.
                  </p>
                </div>

                <div className="border-t border-[#D4DEEC] pt-6">
                  <h3 className="font-display text-base font-semibold text-[#0C1322]">
                    02. Flexible Local Checkout
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B586E]">
                    Complete payment seamlessly with bKash, Nagad, major cards, or Cash on Delivery. Free shipping on orders over{' '}
                    <span className="font-mono tabular-nums text-[#0C1322]">
                      {formatBDT(settings.freeShippingThreshold)}
                    </span>
                    .
                  </p>
                </div>

                <div className="border-t border-[#D4DEEC] pt-6">
                  <h3 className="font-display text-base font-semibold text-[#0C1322]">
                    03. Direct WhatsApp Desk
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-[#4B586E]">
                    Need help choosing specs or placing a bulk business order? Reach our team directly for immediate confirmation.
                  </p>
                  <a
                    href={whatsappDirectUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex items-center gap-2 font-mono text-sm font-semibold tabular-nums text-[#0B63CE] hover:underline"
                  >
                    <MessageCircle className="h-4 w-4" />
                    <span>{settings.whatsappDisplay}</span>
                  </a>
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Section 4: Quiet Minimal Footer */}
        <footer className="border-t border-[#E2E8F2] bg-white">
          <div className="mx-auto flex max-w-[1280px] flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-8">
            <div>
              <p className="font-display text-base font-bold text-[#0C1322]">{settings.name}</p>
              <p className="mt-1 text-xs text-[#5B677B]">
                <span>{settings.location}</span>
                <span className="mx-2 text-[#CBD5E1]" aria-hidden="true">·</span>
                <a
                  href={whatsappDirectUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono tabular-nums hover:text-[#0B63CE]"
                >
                  {settings.whatsappDisplay}
                </a>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-5 text-xs font-medium text-[#4B586E]">
              <button
                type="button"
                onClick={() => handleSelectCategory('All')}
                className="hover:text-[#0C1322] cursor-pointer"
              >
                Collection
              </button>
              <button
                type="button"
                onClick={() => setIsOrdersOpen(true)}
                className="hover:text-[#0C1322] cursor-pointer"
              >
                Orders
              </button>
              <button
                type="button"
                onClick={() => setIsCartOpen(true)}
                className="hover:text-[#0C1322] cursor-pointer"
              >
                Cart ({cartCount})
              </button>
              <button
                type="button"
                onClick={() => navigateTo('/admin')}
                className="hover:text-[#0C1322] cursor-pointer"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => setShowPortal(true)}
                className="inline-flex items-center gap-1.5 text-[#0B63CE] hover:underline cursor-pointer"
              >
                <PlayCircle className="h-3.5 w-3.5" />
                <span>Replay Intro</span>
              </button>
            </div>
          </div>
        </footer>
      </div>

      {/* Product Detail Modal */}
      <ProductDetailModal
        product={activeProduct?.product ?? null}
        initialVariantId={activeProduct?.variantId}
        onClose={() => setActiveProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Slide-Over Shopping Cart */}
      <CartDrawer
        isOpen={isCartOpen}
        items={cart}
        products={products}
        settings={settings}
        onClose={() => setIsCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onCheckout={() => {
          setIsCartOpen(false);
          setIsCheckoutOpen(true);
        }}
      />

      {/* Checkout & Payment Modal */}
      <CheckoutModal
        isOpen={isCheckoutOpen}
        items={cart}
        products={products}
        settings={settings}
        onClose={() => setIsCheckoutOpen(false)}
        onOrderPlaced={handleOrderPlaced}
      />

      {/* Order History Drawer */}
      <OrdersDrawer
        isOpen={isOrdersOpen}
        orders={orders}
        onClose={() => setIsOrdersOpen(false)}
      />

      {/* Subtle Add-to-Cart Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="animate-modal-in fixed right-5 bottom-5 z-40 flex items-center gap-3 rounded-lg border border-[#DCE4F0] bg-[#0C1322] px-4 py-3 text-xs font-medium text-white shadow-xl"
        >
          <Check className="h-4 w-4 shrink-0 text-[#60A5FA]" />
          <span className="max-w-[260px] truncate">{toastMessage}</span>
          <button
            type="button"
            onClick={() => {
              setToastMessage(null);
              setIsCartOpen(true);
            }}
            className="ml-1 font-semibold text-[#60A5FA] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Cart
          </button>
        </div>
      )}
    </div>
  );
}
