import {
  ArrowLeft,
  Check,
  Edit3,
  LayoutDashboard,
  Lock,
  LogOut,
  MessageCircle,
  Package,
  Plus,
  RefreshCw,
  Search,
  Settings,
  ShoppingCart,
  Trash2,
  X,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatBDT } from '../data/products';
import type {
  OrderRecord,
  OrderStatus,
  Product,
  ProductCategory,
  ProductVisualType,
  StoreSettings,
} from '../types';
import { ProductVisual } from './ProductVisual';

interface AdminPanelProps {
  onNavigateHome: () => void;
  onStoreDataChanged: () => void;
}

type AdminTab = 'overview' | 'orders' | 'products' | 'settings';

interface AuthStatusResponse {
  needsSetup: boolean;
  credentialSource: 'env' | 'claimed' | null;
  configuredEmailHint?: string;
  authenticated: boolean;
  email?: string;
}

interface OverviewResponse {
  adminEmail: string;
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    pendingVerification: number;
    readyToShip: number;
    totalProducts: number;
    inStockProducts: number;
  };
  products: Product[];
  orders: OrderRecord[];
  settings: StoreSettings;
}

const ORDER_STATUSES: OrderStatus[] = [
  'Pending Wallet Verification',
  'Confirmed — Preparing Dispatch',
  'Shipped',
  'Delivered',
  'Cancelled',
];

const VISUAL_TYPES: ProductVisualType[] = [
  'headphones',
  'earbuds',
  'speaker',
  'watch',
  'band',
  'powerbank',
  'gancharger',
  'keyboard',
  'mouse',
];

const PRODUCT_CATEGORIES: ProductCategory[] = ['Audio', 'Wearables', 'Charging', 'Workspace'];

function statusTextColor(status: OrderStatus): string {
  switch (status) {
    case 'Delivered':
      return 'text-[#15803D]';
    case 'Shipped':
    case 'Confirmed — Preparing Dispatch':
      return 'text-[#0B63CE]';
    case 'Pending Wallet Verification':
      return 'text-[#B45309]';
    case 'Cancelled':
      return 'text-[#DC2626]';
  }
}

export function AdminPanel({ onNavigateHome, onStoreDataChanged }: AdminPanelProps) {
  // Token lives strictly in React memory — never in localStorage/sessionStorage
  const [token, setToken] = useState<string | null>(null);
  const [adminEmail, setAdminEmail] = useState('');
  const [authLoading, setAuthLoading] = useState(true);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [credentialSource, setCredentialSource] = useState<'env' | 'claimed' | null>(null);

  // Auth forms
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loadingData, setLoadingData] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'error'; text: string } | null>(null);

  const [metrics, setMetrics] = useState<OverviewResponse['metrics']>({
    totalRevenue: 0,
    totalOrders: 0,
    pendingVerification: 0,
    readyToShip: 0,
    totalProducts: 0,
    inStockProducts: 0,
  });
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settingsForm, setSettingsForm] = useState<StoreSettings>({
    name: 'M.S.I Sagor',
    whatsappDisplay: '+880 1971-100003',
    whatsappNumber: '8801971100003',
    merchantNumber: '01971-100003',
    location: 'Dhaka, Bangladesh',
    freeShippingThreshold: 15000,
    dhakaShippingFee: 80,
    outsideShippingFee: 150,
  });

  // Filters
  const [orderSearch, setOrderSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState<'All' | OrderStatus>('All');
  const [productSearch, setProductSearch] = useState('');

  // Product editor modal
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    brand: '',
    sku: '',
    category: 'Audio' as ProductCategory,
    price: '',
    availability: 'In Stock' as Product['availability'],
    visualType: 'headphones' as ProductVisualType,
    warranty: '12 Months Official Warranty',
    summary: '',
    description: '',
    featured: false,
  });
  const [savingProduct, setSavingProduct] = useState(false);
  const [savingSettings, setSavingSettings] = useState(false);

  const flashNotice = (type: 'ok' | 'error', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => {
      setNotice((prev) => (prev?.text === text ? null : prev));
    }, 3000);
  };

  const checkAuthStatus = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await fetch('/api/admin/auth/status');
      if (!res.ok) throw new Error('Unable to reach server');
      const data = (await res.json()) as AuthStatusResponse;
      setNeedsSetup(data.needsSetup);
      setCredentialSource(data.credentialSource);
      if (data.configuredEmailHint && !emailInput) {
        setEmailInput(data.configuredEmailHint);
      }
    } catch {
      setAuthError('Could not connect to the admin server. Please refresh and try again.');
    } finally {
      setAuthLoading(false);
    }
  }, [emailInput]);

  useEffect(() => {
    void checkAuthStatus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadOverview = useCallback(async (activeToken: string) => {
    setLoadingData(true);
    try {
      const res = await fetch('/api/admin/overview', {
        headers: { Authorization: `Bearer ${activeToken}` },
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Your session expired. Please sign in again.');
        return;
      }
      if (!res.ok) throw new Error('Failed to load overview');
      const data = (await res.json()) as OverviewResponse;
      setAdminEmail(data.adminEmail);
      setMetrics(data.metrics);
      setOrders(data.orders);
      setProducts(data.products);
      setSettingsForm(data.settings);
    } catch {
      flashNotice('error', 'Failed to refresh store data.');
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    if (token) {
      void loadOverview(token);
    }
  }, [token, loadOverview]);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');

    if (needsSetup && passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthSubmitting(true);
    try {
      const endpoint = needsSetup ? '/api/admin/setup' : '/api/admin/login';
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: emailInput.trim(),
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as { token?: string; email?: string; error?: string };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Authentication failed.');
        return;
      }
      setToken(data.token);
      setAdminEmail(data.email || emailInput.trim());
      setNeedsSetup(false);
      setPasswordInput('');
      setConfirmPasswordInput('');
      setCredentialSource((prev) => prev ?? 'claimed');
    } catch {
      setAuthError('Network error. Please try again.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (token) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // ignore network errors on logout
      }
    }
    setToken(null);
    setAdminEmail('');
    setPasswordInput('');
    setAuthError('');
  };

  const handleOrderStatusChange = async (orderId: string, status: OrderStatus) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { order?: OrderRecord; error?: string };
      if (!res.ok || !data.order) {
        flashNotice('error', data.error || 'Could not update order status.');
        return;
      }
      await loadOverview(token);
      flashNotice('ok', `Order #${orderId} updated.`);
    } catch {
      flashNotice('error', 'Failed to update order status.');
    }
  };

  const handleDeleteOrder = async (orderId: string) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        flashNotice('error', 'Could not delete order.');
        return;
      }
      await loadOverview(token);
      flashNotice('ok', `Order #${orderId} removed.`);
    } catch {
      flashNotice('error', 'Failed to delete order.');
    }
  };

  const openNewProductEditor = () => {
    setEditingProductId(null);
    setProdForm({
      name: '',
      brand: '',
      sku: `MSI-NW-${Math.floor(100 + Math.random() * 899)}`,
      category: 'Audio',
      price: '',
      availability: 'In Stock',
      visualType: 'headphones',
      warranty: '12 Months Official Warranty',
      summary: '',
      description: '',
      featured: false,
    });
    setEditorOpen(true);
  };

  const openEditProductEditor = (product: Product) => {
    setEditingProductId(product.id);
    setProdForm({
      name: product.name,
      brand: product.brand,
      sku: product.sku,
      category: product.category,
      price: String(product.price),
      availability: product.availability,
      visualType: product.visualType,
      warranty: product.warranty,
      summary: product.summary,
      description: product.description,
      featured: Boolean(product.featured),
    });
    setEditorOpen(true);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingProduct(true);
    try {
      const url = editingProductId
        ? `/api/admin/products/${encodeURIComponent(editingProductId)}`
        : '/api/admin/products';
      const method = editingProductId ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...prodForm,
          price: Number(prodForm.price),
        }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        flashNotice('error', data.error || 'Could not save product.');
        return;
      }
      setEditorOpen(false);
      await loadOverview(token);
      onStoreDataChanged();
      flashNotice('ok', editingProductId ? 'Product updated.' : 'Product added to storefront.');
    } catch {
      flashNotice('error', 'Failed to save product.');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (product: Product) => {
    if (!token) return;
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(product.id)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        flashNotice('error', 'Could not delete product.');
        return;
      }
      await loadOverview(token);
      onStoreDataChanged();
      flashNotice('ok', `Removed ${product.name}.`);
    } catch {
      flashNotice('error', 'Failed to delete product.');
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    setSavingSettings(true);
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(settingsForm),
      });
      const data = (await res.json()) as { settings?: StoreSettings; error?: string };
      if (!res.ok || !data.settings) {
        flashNotice('error', data.error || 'Could not save settings.');
        return;
      }
      setSettingsForm(data.settings);
      onStoreDataChanged();
      flashNotice('ok', 'Store settings updated.');
    } catch {
      flashNotice('error', 'Failed to save settings.');
    } finally {
      setSavingSettings(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    return orders.filter((order) => {
      if (orderFilter !== 'All' && order.status !== orderFilter) return false;
      if (!q) return true;
      return (
        order.id.toLowerCase().includes(q) ||
        order.customer.fullName.toLowerCase().includes(q) ||
        order.customer.phone.toLowerCase().includes(q) ||
        (order.payment.transactionId || '').toLowerCase().includes(q)
      );
    });
  }, [orders, orderSearch, orderFilter]);

  const filteredProducts = useMemo(() => {
    const q = productSearch.trim().toLowerCase();
    return products.filter((p) => {
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, productSearch]);

  // -------------------------------------------------------------------------
  // Auth Screen (First-Run Setup OR Sign In)
  // -------------------------------------------------------------------------
  if (!token) {
    return (
      <div className="flex min-h-screen flex-col bg-[#F6F8FB] text-[#0C1322]">
        <header className="border-b border-[#E2E8F2] bg-white">
          <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-6">
            <span className="font-display text-base font-bold tracking-tight text-[#0C1322]">
              {settingsForm.name}
            </span>
            <button
              type="button"
              onClick={onNavigateHome}
              className="inline-flex items-center gap-2 text-sm font-medium text-[#4B586E] transition-colors hover:text-[#0C1322] cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Storefront</span>
            </button>
          </div>
        </header>

        <main className="flex flex-1 items-center justify-center px-5 py-12">
          <div className="w-full max-w-md rounded-2xl border border-[#DCE4F0] bg-white p-8 shadow-[0_12px_32px_-16px_rgba(12,19,34,0.1)]">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#0B63CE]/10 text-[#0B63CE]">
              <Lock className="h-5 w-5" />
            </div>

            <h1 className="mt-5 font-display text-2xl font-bold tracking-tight text-[#0C1322]">
              {authLoading
                ? 'Checking Access'
                : needsSetup
                ? 'Set Up Admin Account'
                : 'Admin Sign In'}
            </h1>
            <p className="mt-1.5 text-sm leading-relaxed text-[#4B586E]">
              {authLoading
                ? 'Connecting to M.S.I Sagor store backend.'
                : needsSetup
                ? 'Create the owner credentials once to unlock orders, inventory, and store settings.'
                : 'Sign in with your administrator email and password to manage orders and catalog.'}
            </p>

            {authError && (
              <div
                role="alert"
                className="mt-5 rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]"
              >
                {authError}
              </div>
            )}

            {!authLoading && (
              <form onSubmit={(e) => void handleAuthSubmit(e)} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="admin-email" className="block text-xs font-medium text-[#4B586E]">
                    Admin Email
                  </label>
                  <input
                    id="admin-email"
                    type="email"
                    required
                    autoComplete="username"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="owner@domain.com"
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D4DEEC] bg-white px-3.5 text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="admin-pass" className="block text-xs font-medium text-[#4B586E]">
                    {needsSetup ? 'Create Password' : 'Password'}
                  </label>
                  <input
                    id="admin-pass"
                    type="password"
                    required
                    autoComplete={needsSetup ? 'new-password' : 'current-password'}
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder={needsSetup ? 'Minimum 6 characters' : 'Enter password'}
                    className="mt-1.5 h-11 w-full rounded-lg border border-[#D4DEEC] bg-white px-3.5 text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>

                {needsSetup && (
                  <div>
                    <label htmlFor="admin-confirm" className="block text-xs font-medium text-[#4B586E]">
                      Confirm Password
                    </label>
                    <input
                      id="admin-confirm"
                      type="password"
                      required
                      autoComplete="new-password"
                      value={confirmPasswordInput}
                      onChange={(e) => setConfirmPasswordInput(e.target.value)}
                      placeholder="Re-enter password"
                      className="mt-1.5 h-11 w-full rounded-lg border border-[#D4DEEC] bg-white px-3.5 text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authSubmitting}
                  className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-lg bg-[#0B63CE] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#084EA6] disabled:opacity-60 cursor-pointer"
                >
                  {authSubmitting
                    ? 'Verifying…'
                    : needsSetup
                    ? 'Claim Admin Access'
                    : 'Sign In'}
                </button>

                {needsSetup && (
                  <p className="pt-1 text-xs leading-relaxed text-[#5B677B]">
                    For production deployments, configure <span className="font-mono text-[#334155]">ADMIN_EMAIL</span> and <span className="font-mono text-[#334155]">ADMIN_PASSWORD</span> in your environment secrets.
                  </p>
                )}
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  // -------------------------------------------------------------------------
  // Authenticated Admin Workspace
  // -------------------------------------------------------------------------
  const navItems: Array<{ id: AdminTab; label: string; icon: typeof LayoutDashboard }> = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders', icon: ShoppingCart },
    { id: 'products', label: 'Products', icon: Package },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const activeTabLabel = navItems.find((item) => item.id === activeTab)?.label ?? 'Overview';

  return (
    <div className="flex min-h-screen bg-[#F6F8FB] text-[#0C1322]">
      {/* Left Sidebar (Desktop) */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-[#E2E8F2] bg-white lg:flex">
        <div className="flex h-16 items-center border-b border-[#E2E8F2] px-6">
          <span className="font-display text-base font-bold tracking-tight text-[#0C1322]">
            {settingsForm.name}
          </span>
        </div>

        <nav aria-label="Admin navigation" className="flex-1 space-y-1 p-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`flex h-10 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#0B63CE]/10 text-[#0B63CE]'
                    : 'text-[#4B586E] hover:bg-[#F3F6FA] hover:text-[#0C1322]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="space-y-2 border-t border-[#E2E8F2] p-4">
          <p className="truncate px-2 text-xs text-[#5B677B]" title={adminEmail}>
            {adminEmail}
          </p>
          <button
            type="button"
            onClick={onNavigateHome}
            className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F3F6FA] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Storefront</span>
          </button>
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex h-9 w-full items-center gap-2.5 rounded-lg px-2 text-xs font-medium text-[#DC2626] transition-colors hover:bg-[#FEF2F2] cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar Contract: Breadcrumb left, max 2 actions right */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-[#E2E8F2] bg-white px-5 sm:px-8">
          <div className="flex items-center gap-2 text-sm min-w-0">
            <span className="text-[#5B677B] whitespace-nowrap shrink-0">Admin</span>
            <span className="text-[#CBD5E1]" aria-hidden="true">/</span>
            <span className="font-display font-semibold text-[#0C1322] truncate">
              {activeTabLabel}
            </span>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => token && void loadOverview(token)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DCE4F0] bg-white px-3 text-xs font-medium text-[#334155] transition-colors hover:bg-[#F3F6FA] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>

            <button
              type="button"
              onClick={openNewProductEditor}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#0B63CE] px-3.5 text-xs font-semibold text-white transition-colors hover:bg-[#084EA6] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </header>

        {/* Mobile Tab Strip */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#E2E8F2] bg-white px-4 py-2 lg:hidden">
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                  active ? 'bg-[#0B63CE]/10 text-[#0B63CE]' : 'text-[#5B677B]'
                }`}
              >
                {item.label}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="ml-auto rounded-md px-3 py-1.5 text-xs font-semibold text-[#DC2626] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign Out
          </button>
        </div>

        {/* Content Body */}
        <main className="mx-auto w-full max-w-[1200px] flex-1 space-y-6 p-5 sm:p-8">
          {credentialSource === 'claimed' && (
            <div className="rounded-lg border border-[#DCE4F0] bg-white px-4 py-3 text-xs text-[#4B586E]">
              Using session-claimed admin credentials. Set <span className="font-mono text-[#0C1322]">ADMIN_EMAIL</span> and <span className="font-mono text-[#0C1322]">ADMIN_PASSWORD</span> in Settings &rarr; Secrets before deploying permanently.
            </div>
          )}

          {notice && (
            <div
              role="status"
              className={`flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium ${
                notice.type === 'ok'
                  ? 'border-[#BFDBFE] bg-[#EFF6FF] text-[#1E40AF]'
                  : 'border-[#FECACA] bg-[#FEF2F2] text-[#991B1B]'
              }`}
            >
              {notice.type === 'ok' && <Check className="h-4 w-4 shrink-0" />}
              <span>{notice.text}</span>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="rounded-xl border border-[#E2E8F2] bg-white p-5">
                  <p className="text-xs font-medium text-[#5B677B]">Total Revenue</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0C1322]">
                    {formatBDT(metrics.totalRevenue)}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F2] bg-white p-5">
                  <p className="text-xs font-medium text-[#5B677B]">Orders Received</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0C1322]">
                    {metrics.totalOrders}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F2] bg-white p-5">
                  <p className="text-xs font-medium text-[#5B677B]">Pending Verification</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#B45309]">
                    {metrics.pendingVerification}
                  </p>
                </div>
                <div className="rounded-xl border border-[#E2E8F2] bg-white p-5">
                  <p className="text-xs font-medium text-[#5B677B]">In-Stock Gadgets</p>
                  <p className="mt-2 font-mono text-2xl font-semibold tabular-nums text-[#0C1322]">
                    {metrics.inStockProducts}
                    <span className="text-sm font-normal text-[#64748B]">
                      {' '}/ {metrics.totalProducts}
                    </span>
                  </p>
                </div>
              </div>

              {/* Recent Orders Preview */}
              <div className="overflow-hidden rounded-xl border border-[#E2E8F2] bg-white">
                <div className="flex items-center justify-between border-b border-[#E2E8F2] px-6 py-4">
                  <h2 className="font-display text-sm font-semibold text-[#0C1322]">
                    Recent Orders
                  </h2>
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    className="text-xs font-semibold text-[#0B63CE] hover:underline cursor-pointer"
                  >
                    View all
                  </button>
                </div>

                {orders.length === 0 ? (
                  <div className="px-6 py-12 text-center">
                    <p className="text-sm font-medium text-[#0C1322]">No orders placed yet</p>
                    <p className="mt-1 text-xs text-[#5B677B]">
                      When customers check out on the storefront, their orders appear here in real time.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#E2E8F2] bg-[#F8FAFD] text-xs font-medium text-[#5B677B]">
                        <tr>
                          <th className="px-6 py-3">Order ID</th>
                          <th className="px-6 py-3">Customer</th>
                          <th className="px-6 py-3">Payment</th>
                          <th className="px-6 py-3">Status</th>
                          <th className="px-6 py-3 text-right">Total</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2F7]">
                        {orders.slice(0, 6).map((order) => (
                          <tr key={order.id} className="hover:bg-[#F8FAFD]">
                            <td className="px-6 py-3 font-mono text-xs font-semibold tabular-nums text-[#0C1322] whitespace-nowrap">
                              #{order.id}
                            </td>
                            <td className="px-6 py-3 whitespace-nowrap">
                              <p className="font-medium text-[#0C1322]">{order.customer.fullName}</p>
                              <p className="font-mono text-xs text-[#5B677B]">{order.customer.phone}</p>
                            </td>
                            <td className="px-6 py-3 text-xs text-[#334155] whitespace-nowrap">
                              <span className="font-semibold uppercase">
                                {order.payment.method === 'cod' ? 'COD' : order.payment.method}
                              </span>
                              {order.payment.transactionId && (
                                <span className="ml-1.5 font-mono text-[#5B677B]">
                                  {order.payment.transactionId}
                                </span>
                              )}
                            </td>
                            <td className={`px-6 py-3 text-xs font-medium whitespace-nowrap ${statusTextColor(order.status)}`}>
                              {order.status}
                            </td>
                            <td className="px-6 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#0C1322] whitespace-nowrap">
                              {formatBDT(order.total)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ORDERS TAB */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="search"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search ID, name, phone, TrxID..."
                    className="h-10 w-full rounded-lg border border-[#DCE4F0] bg-white pr-3 pl-9 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>

                <select
                  aria-label="Filter orders by status"
                  value={orderFilter}
                  onChange={(e) => setOrderFilter(e.target.value as 'All' | OrderStatus)}
                  className="h-10 rounded-lg border border-[#DCE4F0] bg-white px-3 text-sm font-medium text-[#334155] focus:border-[#0B63CE] focus:outline-none cursor-pointer"
                >
                  <option value="All">All Statuses</option>
                  {ORDER_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#E2E8F2] bg-white">
                {filteredOrders.length === 0 ? (
                  <div className="px-6 py-16 text-center">
                    <p className="font-display text-sm font-semibold text-[#0C1322]">
                      No orders match your filter
                    </p>
                    <p className="mt-1 text-xs text-[#5B677B]">
                      Orders submitted through the storefront checkout appear here automatically.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-[#E2E8F2] bg-[#F8FAFD] text-xs font-medium text-[#5B677B]">
                        <tr>
                          <th className="px-5 py-3">Order</th>
                          <th className="px-5 py-3">Customer</th>
                          <th className="px-5 py-3">Items</th>
                          <th className="px-5 py-3">Payment</th>
                          <th className="px-5 py-3">Status</th>
                          <th className="px-5 py-3 text-right">Total</th>
                          <th className="px-5 py-3 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#EEF2F7]">
                        {filteredOrders.map((order) => {
                          const waPhone = order.customer.phone.replace(/\D/g, '');
                          const waHref = `https://wa.me/${waPhone.startsWith('88') ? waPhone : `88${waPhone}`}?text=${encodeURIComponent(
                            `Hello ${order.customer.fullName}, update on your ${settingsForm.name} Order #${order.id}: ${order.status}.`
                          )}`;

                          return (
                            <tr key={order.id} className="hover:bg-[#F8FAFD]">
                              <td className="px-5 py-3.5 align-top whitespace-nowrap">
                                <p className="font-mono text-xs font-semibold tabular-nums text-[#0C1322]">
                                  #{order.id}
                                </p>
                                <p className="mt-0.5 text-[11px] text-[#5B677B]">
                                  {new Date(order.createdAt).toLocaleDateString('en-US', {
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </p>
                              </td>
                              <td className="px-5 py-3.5 align-top">
                                <p className="font-medium text-[#0C1322] whitespace-nowrap">
                                  {order.customer.fullName}
                                </p>
                                <p className="font-mono text-xs text-[#5B677B] whitespace-nowrap">
                                  {order.customer.phone}
                                </p>
                                <p className="mt-0.5 max-w-[200px] truncate text-[11px] text-[#64748B]">
                                  {order.customer.address}, {order.customer.city}
                                </p>
                              </td>
                              <td className="px-5 py-3.5 align-top text-xs text-[#334155]">
                                {order.items.map((item) => (
                                  <p key={`${item.productId}-${item.variantLabel}`} className="whitespace-nowrap">
                                    {item.name} × {item.quantity}
                                  </p>
                                ))}
                              </td>
                              <td className="px-5 py-3.5 align-top text-xs whitespace-nowrap">
                                <p className="font-semibold uppercase text-[#0C1322]">
                                  {order.payment.method === 'cod' ? 'Cash on Delivery' : order.payment.method}
                                </p>
                                {order.payment.transactionId && (
                                  <p className="font-mono text-[11px] text-[#0B63CE]">
                                    {order.payment.transactionId}
                                  </p>
                                )}
                                {order.payment.cardLast4 && (
                                  <p className="font-mono text-[11px] text-[#5B677B]">
                                    •••• {order.payment.cardLast4}
                                  </p>
                                )}
                              </td>
                              <td className="px-5 py-3.5 align-top whitespace-nowrap">
                                <select
                                  aria-label={`Status for order ${order.id}`}
                                  value={order.status}
                                  onChange={(e) =>
                                    void handleOrderStatusChange(
                                      order.id,
                                      e.target.value as OrderStatus
                                    )
                                  }
                                  className={`h-8 rounded-md border border-[#DCE4F0] bg-white px-2 text-xs font-medium cursor-pointer focus:border-[#0B63CE] focus:outline-none ${statusTextColor(order.status)}`}
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st} className="text-[#0C1322]">
                                      {st}
                                    </option>
                                  ))}
                                </select>
                              </td>
                              <td className="px-5 py-3.5 align-top text-right font-mono text-xs font-semibold tabular-nums text-[#0C1322] whitespace-nowrap">
                                {formatBDT(order.total)}
                              </td>
                              <td className="px-5 py-3.5 align-top text-right whitespace-nowrap">
                                <div className="inline-flex items-center gap-1.5">
                                  <a
                                    href={waHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    aria-label={`Message ${order.customer.fullName} on WhatsApp`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE4F0] text-[#0B63CE] hover:bg-[#EFF6FF]"
                                  >
                                    <MessageCircle className="h-3.5 w-3.5" />
                                  </a>
                                  <button
                                    type="button"
                                    onClick={() => void handleDeleteOrder(order.id)}
                                    aria-label={`Delete order ${order.id}`}
                                    className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE4F0] text-[#64748B] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* PRODUCTS TAB */}
          {activeTab === 'products' && (
            <div className="space-y-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div className="relative w-full sm:max-w-xs">
                  <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-[#64748B]" />
                  <input
                    type="search"
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    placeholder="Search product, SKU, brand..."
                    className="h-10 w-full rounded-lg border border-[#DCE4F0] bg-white pr-3 pl-9 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
                <span className="text-xs text-[#5B677B]">
                  <span className="font-mono tabular-nums text-[#0C1322]">{filteredProducts.length}</span>{' '}
                  products in catalog
                </span>
              </div>

              <div className="overflow-hidden rounded-xl border border-[#E2E8F2] bg-white">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#E2E8F2] bg-[#F8FAFD] text-xs font-medium text-[#5B677B]">
                      <tr>
                        <th className="px-5 py-3">Product</th>
                        <th className="px-5 py-3">SKU</th>
                        <th className="px-5 py-3">Category</th>
                        <th className="px-5 py-3">Status</th>
                        <th className="px-5 py-3 text-right">Price</th>
                        <th className="px-5 py-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EEF2F7]">
                      {filteredProducts.map((product) => (
                        <tr key={product.id} className="hover:bg-[#F8FAFD]">
                          <td className="px-5 py-3">
                            <div className="flex items-center gap-3">
                              <div className="h-11 w-14 shrink-0 overflow-hidden rounded-md border border-[#E2E8F2]">
                                <ProductVisual
                                  type={product.visualType}
                                  accentHex={product.variants[0]?.swatch}
                                  className="h-full w-full"
                                />
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-medium text-[#0C1322]">{product.name}</p>
                                <p className="text-xs text-[#5B677B]">{product.brand}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-[#4B586E] whitespace-nowrap">
                            {product.sku}
                          </td>
                          <td className="px-5 py-3 text-xs text-[#334155] whitespace-nowrap">
                            {product.category}
                          </td>
                          <td className="px-5 py-3 text-xs font-medium whitespace-nowrap">
                            <span
                              className={
                                product.availability === 'In Stock'
                                  ? 'text-[#15803D]'
                                  : product.availability === 'Limited Run'
                                  ? 'text-[#B45309]'
                                  : 'text-[#DC2626]'
                              }
                            >
                              {product.availability}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-right font-mono text-xs font-semibold tabular-nums text-[#0C1322] whitespace-nowrap">
                            {formatBDT(product.price)}
                          </td>
                          <td className="px-5 py-3 text-right whitespace-nowrap">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => openEditProductEditor(product)}
                                aria-label={`Edit ${product.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE4F0] text-[#334155] hover:border-[#0B63CE] hover:text-[#0B63CE] cursor-pointer"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleDeleteProduct(product)}
                                aria-label={`Delete ${product.name}`}
                                className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-[#DCE4F0] text-[#64748B] hover:border-[#FECACA] hover:bg-[#FEF2F2] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <form
              onSubmit={(e) => void handleSaveSettings(e)}
              className="max-w-2xl rounded-xl border border-[#E2E8F2] bg-white p-6 sm:p-8"
            >
              <h2 className="font-display text-lg font-bold text-[#0C1322]">Storefront Settings</h2>
              <p className="mt-1 text-sm text-[#4B586E]">
                Updates apply immediately to the storefront header, checkout totals, and WhatsApp links.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="set-name" className="block text-xs font-medium text-[#4B586E]">
                    Business Name
                  </label>
                  <input
                    id="set-name"
                    type="text"
                    required
                    value={settingsForm.name}
                    onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-location" className="block text-xs font-medium text-[#4B586E]">
                    Location
                  </label>
                  <input
                    id="set-location"
                    type="text"
                    value={settingsForm.location}
                    onChange={(e) => setSettingsForm({ ...settingsForm, location: e.target.value })}
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-wa-display" className="block text-xs font-medium text-[#4B586E]">
                    WhatsApp Display Number
                  </label>
                  <input
                    id="set-wa-display"
                    type="text"
                    required
                    value={settingsForm.whatsappDisplay}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappDisplay: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 font-mono text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-wa-num" className="block text-xs font-medium text-[#4B586E]">
                    WhatsApp Link Digits
                  </label>
                  <input
                    id="set-wa-num"
                    type="text"
                    required
                    value={settingsForm.whatsappNumber}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, whatsappNumber: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 font-mono text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-merchant" className="block text-xs font-medium text-[#4B586E]">
                    bKash / Nagad Merchant Number
                  </label>
                  <input
                    id="set-merchant"
                    type="text"
                    value={settingsForm.merchantNumber}
                    onChange={(e) =>
                      setSettingsForm({ ...settingsForm, merchantNumber: e.target.value })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 font-mono text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-free" className="block text-xs font-medium text-[#4B586E]">
                    Free Shipping Threshold (৳)
                  </label>
                  <input
                    id="set-free"
                    type="number"
                    min={0}
                    value={settingsForm.freeShippingThreshold}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        freeShippingThreshold: Number(e.target.value),
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 font-mono text-sm tabular-nums text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-dhaka" className="block text-xs font-medium text-[#4B586E]">
                    Inside Dhaka Delivery Fee (৳)
                  </label>
                  <input
                    id="set-dhaka"
                    type="number"
                    min={0}
                    value={settingsForm.dhakaShippingFee}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        dhakaShippingFee: Number(e.target.value),
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 font-mono text-sm tabular-nums text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="set-outside" className="block text-xs font-medium text-[#4B586E]">
                    Outside Dhaka Delivery Fee (৳)
                  </label>
                  <input
                    id="set-outside"
                    type="number"
                    min={0}
                    value={settingsForm.outsideShippingFee}
                    onChange={(e) =>
                      setSettingsForm({
                        ...settingsForm,
                        outsideShippingFee: Number(e.target.value),
                      })
                    }
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 font-mono text-sm tabular-nums text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <button
                  type="submit"
                  disabled={savingSettings}
                  className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0B63CE] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#084EA6] disabled:opacity-60 cursor-pointer"
                >
                  {savingSettings ? 'Saving…' : 'Save Changes'}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>

      {/* Add / Edit Product Modal */}
      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={editingProductId ? 'Edit product' : 'Add product'}
        >
          <div
            onClick={() => setEditorOpen(false)}
            className="animate-backdrop-in absolute inset-0 bg-[#0C1322]/45 backdrop-blur-[2px]"
          />

          <form
            onSubmit={(e) => void handleSaveProduct(e)}
            className="animate-modal-in clean-scroll relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#DCE4F0] bg-white p-6 shadow-2xl sm:p-7"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0C1322]">
                {editingProductId ? 'Edit Product' : 'Add New Product'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                aria-label="Close editor"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F2] text-[#334155] hover:bg-[#F3F6FA] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="pf-name" className="block text-xs font-medium text-[#4B586E]">
                  Product Name
                </label>
                <input
                  id="pf-name"
                  type="text"
                  required
                  value={prodForm.name}
                  onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="pf-brand" className="block text-xs font-medium text-[#4B586E]">
                  Brand
                </label>
                <input
                  id="pf-brand"
                  type="text"
                  required
                  value={prodForm.brand}
                  onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="pf-sku" className="block text-xs font-medium text-[#4B586E]">
                  SKU
                </label>
                <input
                  id="pf-sku"
                  type="text"
                  required
                  value={prodForm.sku}
                  onChange={(e) => setProdForm({ ...prodForm, sku: e.target.value.toUpperCase() })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 font-mono text-sm uppercase text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="pf-cat" className="block text-xs font-medium text-[#4B586E]">
                  Category
                </label>
                <select
                  id="pf-cat"
                  value={prodForm.category}
                  onChange={(e) =>
                    setProdForm({ ...prodForm, category: e.target.value as ProductCategory })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="pf-price" className="block text-xs font-medium text-[#4B586E]">
                  Price (৳)
                </label>
                <input
                  id="pf-price"
                  type="number"
                  min={1}
                  required
                  value={prodForm.price}
                  onChange={(e) => setProdForm({ ...prodForm, price: e.target.value })}
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 font-mono text-sm tabular-nums text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="pf-avail" className="block text-xs font-medium text-[#4B586E]">
                  Availability
                </label>
                <select
                  id="pf-avail"
                  value={prodForm.availability}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      availability: e.target.value as Product['availability'],
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                >
                  <option value="In Stock">In Stock</option>
                  <option value="Limited Run">Limited Run</option>
                  <option value="Out of Stock">Out of Stock</option>
                </select>
              </div>

              <div>
                <label htmlFor="pf-vis" className="block text-xs font-medium text-[#4B586E]">
                  Illustration Style
                </label>
                <select
                  id="pf-vis"
                  value={prodForm.visualType}
                  onChange={(e) =>
                    setProdForm({
                      ...prodForm,
                      visualType: e.target.value as ProductVisualType,
                    })
                  }
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm capitalize text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                >
                  {VISUAL_TYPES.map((vt) => (
                    <option key={vt} value={vt}>
                      {vt}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="pf-summary" className="block text-xs font-medium text-[#4B586E]">
                  Short Summary
                </label>
                <input
                  id="pf-summary"
                  type="text"
                  value={prodForm.summary}
                  onChange={(e) => setProdForm({ ...prodForm, summary: e.target.value })}
                  placeholder="Key highlight specs separated by ·"
                  className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="pf-desc" className="block text-xs font-medium text-[#4B586E]">
                  Description
                </label>
                <textarea
                  id="pf-desc"
                  rows={3}
                  value={prodForm.description}
                  onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })}
                  className="mt-1 w-full rounded-lg border border-[#D4DEEC] px-3 py-2 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-[#334155] sm:col-span-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodForm.featured}
                  onChange={(e) => setProdForm({ ...prodForm, featured: e.target.checked })}
                  className="h-4 w-4 rounded border-[#CBD5E1] accent-[#0B63CE]"
                />
                <span>Feature at top of storefront catalog</span>
              </label>
            </div>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-[#DCE4F0] px-4 text-xs font-semibold text-[#334155] hover:bg-[#F3F6FA] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingProduct}
                className="inline-flex h-10 items-center justify-center rounded-lg bg-[#0B63CE] px-5 text-xs font-semibold text-white hover:bg-[#084EA6] disabled:opacity-60 cursor-pointer"
              >
                {savingProduct
                  ? 'Saving…'
                  : editingProductId
                  ? 'Save Changes'
                  : 'Create Product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
