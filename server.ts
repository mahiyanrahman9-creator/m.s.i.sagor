import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// ---------------------------------------------------------------------------
// Data models & initial seed
// ---------------------------------------------------------------------------

type ProductCategory = 'Audio' | 'Wearables' | 'Charging' | 'Workspace';
type ProductVisualType =
  | 'headphones'
  | 'earbuds'
  | 'speaker'
  | 'watch'
  | 'band'
  | 'powerbank'
  | 'gancharger'
  | 'keyboard'
  | 'mouse';
type OrderStatus =
  | 'Pending Wallet Verification'
  | 'Confirmed — Preparing Dispatch'
  | 'Shipped'
  | 'Delivered'
  | 'Cancelled';
type PaymentMethod = 'bkash' | 'nagad' | 'card' | 'cod';
type DeliveryZone = 'dhaka' | 'outside';

interface ProductVariant {
  id: string;
  label: string;
  swatch: string;
  priceDelta?: number;
}

interface ProductSpec {
  label: string;
  value: string;
}

interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  category: ProductCategory;
  price: number;
  summary: string;
  description: string;
  availability: 'In Stock' | 'Limited Run' | 'Out of Stock';
  warranty: string;
  visualType: ProductVisualType;
  variants: ProductVariant[];
  specs: ProductSpec[];
  featured?: boolean;
}

interface OrderRecord {
  id: string;
  createdAt: string;
  status: OrderStatus;
  customer: {
    fullName: string;
    phone: string;
    email: string;
    address: string;
    city: string;
    zone: DeliveryZone;
    notes: string;
  };
  payment: {
    method: PaymentMethod;
    walletNumber?: string;
    transactionId?: string;
    cardHolder?: string;
    cardLast4?: string;
  };
  items: Array<{
    productId: string;
    sku: string;
    name: string;
    variantLabel: string;
    unitPrice: number;
    quantity: number;
  }>;
  subtotal: number;
  shippingFee: number;
  total: number;
}

interface StoreSettings {
  name: string;
  whatsappDisplay: string;
  whatsappNumber: string;
  merchantNumber: string;
  location: string;
  freeShippingThreshold: number;
  dhakaShippingFee: number;
  outsideShippingFee: number;
}

const storeSettings: StoreSettings = {
  name: 'M.S.I Sagor',
  whatsappDisplay: '+880 1971-100003',
  whatsappNumber: '8801971100003',
  merchantNumber: '01971-100003',
  location: 'Dhaka, Bangladesh',
  freeShippingThreshold: 15000,
  dhakaShippingFee: 80,
  outsideShippingFee: 150,
};

let products: Product[] = [
  {
    id: 'kora-nc9',
    sku: 'MSI-AU-109',
    name: 'Kora NC-9 Reference Headphones',
    brand: 'Kora Acoustic',
    category: 'Audio',
    price: 24500,
    summary: 'Adaptive hybrid ANC · 52-hour playback · Aluminum yoke',
    description:
      'Engineered with 45mm titanium-coated dynamic drivers and six-microphone adaptive cancellation. Machined anodized arms and lambskin-soft memory foam pads balance studio detail with all-day listening comfort.',
    availability: 'In Stock',
    warranty: '12 Months Official Warranty',
    visualType: 'headphones',
    featured: true,
    variants: [
      { id: 'obsidian', label: 'Obsidian Slate', swatch: '#1E2532' },
      { id: 'silver', label: 'Arctic Silver', swatch: '#CBD4DF' },
      { id: 'cobalt', label: 'Cobalt Blue', swatch: '#0B63CE', priceDelta: 500 },
    ],
    specs: [
      { label: 'Driver Size', value: '45mm Titanium' },
      { label: 'Battery Life', value: '52 hrs (ANC On)' },
      { label: 'Connectivity', value: 'BT 5.4 · USB-C Audio' },
      { label: 'Codecs', value: 'LDAC · AAC · aptX HD' },
      { label: 'Weight', value: '268 g' },
    ],
  },
  {
    id: 'silon-buds-pro',
    sku: 'MSI-AU-204',
    name: 'Silon Air Studio Earbuds',
    brand: 'Silon Labs',
    category: 'Audio',
    price: 11800,
    summary: 'Dual-driver spatial audio · Wireless Qi2 case',
    description:
      'Compact precision wireless earbuds combining a balanced armature tweeter with a custom 10mm bass unit inside an acoustic ceramic shell. Seamless multipoint switching between phone and laptop.',
    availability: 'In Stock',
    warranty: '12 Months Official Warranty',
    visualType: 'earbuds',
    variants: [
      { id: 'porcelain', label: 'Ceramic White', swatch: '#E7ECF2' },
      { id: 'graphite', label: 'Graphite', swatch: '#283141' },
      { id: 'ice', label: 'Glacier Blue', swatch: '#6BA0DA' },
    ],
    specs: [
      { label: 'Total Playback', value: '36 hrs w/ Case' },
      { label: 'Noise Control', value: '48dB Adaptive ANC' },
      { label: 'Water Rating', value: 'IPX5 Sweat Proof' },
      { label: 'Charging', value: 'USB-C · Qi2 Wireless' },
      { label: 'Latency', value: '42 ms Low Latency' },
    ],
  },
  {
    id: 'meridian-monolith',
    sku: 'MSI-AU-312',
    name: 'Monolith M2 Wireless Speaker',
    brand: 'Meridian Desk',
    category: 'Audio',
    price: 18900,
    summary: '360° room-filling sound · Brushed steel acoustic grille',
    description:
      'An architectural tabletop speaker machined from extruded aluminum with dual opposing passive radiators. Tuned for crisp vocal clarity at desk volume and deep, controlled warmth across open living rooms.',
    availability: 'Limited Run',
    warranty: '12 Months Official Warranty',
    visualType: 'speaker',
    variants: [
      { id: 'titanium', label: 'Brushed Steel', swatch: '#B8C3D0' },
      { id: 'charcoal', label: 'Matte Charcoal', swatch: '#202631' },
    ],
    specs: [
      { label: 'Output Power', value: '60W RMS Tri-Amp' },
      { label: 'Frequency', value: '44 Hz – 28 kHz' },
      { label: 'Battery Life', value: '18 hrs Portable' },
      { label: 'Inputs', value: 'BT 5.4 · AUX · AirPlay' },
      { label: 'Weight', value: '1.42 kg' },
    ],
  },
  {
    id: 'vanguard-ti-watch',
    sku: 'MSI-WR-101',
    name: 'Vanguard Series 4 Titanium',
    brand: 'Vanguard Tech',
    category: 'Wearables',
    price: 32500,
    summary: 'Sapphire LTPO OLED · Dual-band GPS · 10-day battery',
    description:
      'Grade-5 brushed titanium chassis paired with a flat sapphire crystal display peaking at 2,200 nits. Tracks ECG rhythm, blood oxygen, skin temperature, and dual-frequency satellite routes effortlessly.',
    availability: 'In Stock',
    warranty: '12 Months Official Warranty',
    visualType: 'watch',
    featured: true,
    variants: [
      { id: 'natural', label: 'Natural Titanium', swatch: '#A6B0BD' },
      { id: 'black', label: 'DLC Black', swatch: '#19202B', priceDelta: 1000 },
      { id: 'cobalt', label: 'Cobalt Strap', swatch: '#0B63CE' },
    ],
    specs: [
      { label: 'Case Size', value: '45mm Grade-5 Ti' },
      { label: 'Display', value: '1.46" LTPO Sapphire' },
      { label: 'Water Resistance', value: '5 ATM · Dive Ready' },
      { label: 'Battery', value: 'Up to 10 Days' },
      { label: 'Sensors', value: 'ECG · SpO2 · Dual GPS' },
    ],
  },
  {
    id: 'pulse-halo-band',
    sku: 'MSI-WR-218',
    name: 'Halo Core Fitness Band',
    brand: 'Pulse Instruments',
    category: 'Wearables',
    price: 6900,
    summary: 'Featherweight 21g · Sleep & recovery metrics · 14-day charge',
    description:
      'Minimal distraction health tracker with an edge-to-edge curved glass display and precision optical heart sensor. Built to disappear on the wrist while delivering daily readiness and workout insights.',
    availability: 'In Stock',
    warranty: '6 Months Replacement Warranty',
    visualType: 'band',
    variants: [
      { id: 'midnight', label: 'Midnight Ink', swatch: '#1C2433' },
      { id: 'cobalt', label: 'Cobalt Blue', swatch: '#0B63CE' },
      { id: 'mist', label: 'Mist Grey', swatch: '#C9D2DE' },
    ],
    specs: [
      { label: 'Weight', value: '21 g (with strap)' },
      { label: 'Battery Life', value: '14 Days Typical' },
      { label: 'Water Rating', value: '5 ATM Swim Ready' },
      { label: 'Display', value: '1.52" AMOLED 60Hz' },
      { label: 'Compatibility', value: 'iOS 15+ · Android 10+' },
    ],
  },
  {
    id: 'volt-25k-bank',
    sku: 'MSI-CH-115',
    name: 'VoltCell 25,000mAh 140W Bank',
    brand: 'VoltCell Power',
    category: 'Charging',
    price: 9400,
    summary: 'Airline-safe · Dual USB-C PD 3.1 · Smart wattage display',
    description:
      'Capable of fast-charging a 16-inch laptop and smartphone simultaneously. Enclosed in a ribbed anodized aluminum shell with a recessed micro-OLED readout displaying real-time output watts and charge cycles.',
    availability: 'In Stock',
    warranty: '12 Months Official Warranty',
    visualType: 'powerbank',
    featured: true,
    variants: [
      { id: 'slate', label: 'Space Slate', swatch: '#2B3442' },
      { id: 'silver', label: 'Raw Aluminum', swatch: '#C5CFD9' },
    ],
    specs: [
      { label: 'Capacity', value: '25,000 mAh / 90 Wh' },
      { label: 'Max Output', value: '140W PD 3.1 Single' },
      { label: 'Ports', value: '2× USB-C · 1× USB-A' },
      { label: 'Recharge Time', value: '58 min (100W In)' },
      { label: 'Weight', value: '510 g' },
    ],
  },
  {
    id: 'gan-100-hub',
    sku: 'MSI-CH-240',
    name: 'AeroGaN 100W 4-Port Charger',
    brand: 'VoltCell Power',
    category: 'Charging',
    price: 4850,
    summary: 'GaN III silicon · Foldable plug · Dynamic power split',
    description:
      'Replace four separate travel adapters with a single palm-sized GaN III power brick. Intelligent thermal management regulates voltage dynamically across laptops, tablets, cameras, and earbuds.',
    availability: 'In Stock',
    warranty: '12 Months Official Warranty',
    visualType: 'gancharger',
    variants: [
      { id: 'white', label: 'Arctic White', swatch: '#E9EEF5' },
      { id: 'obsidian', label: 'Obsidian', swatch: '#1F2633' },
    ],
    specs: [
      { label: 'Total Output', value: '100W Max GaN III' },
      { label: 'Ports', value: '3× USB-C · 1× USB-A' },
      { label: 'Input Voltage', value: '100–240V Worldwide' },
      { label: 'Protection', value: 'Over-Temp · Surge' },
      { label: 'Dimensions', value: '68 × 54 × 31 mm' },
    ],
  },
  {
    id: 'axis-75-keyboard',
    sku: 'MSI-WS-104',
    name: 'Axis 75 CNC Mechanical Keyboard',
    brand: 'Axis Foundry',
    category: 'Workspace',
    price: 14200,
    summary: 'CNC aluminum body · Gasket mount · Hot-swap tri-mode',
    description:
      'Precision-milled 75% compact keyboard with a machined rotary volume encoder, double-shot PBT keycaps, and multi-layer poron acoustic dampening for a muted, effortless typing feel.',
    availability: 'Limited Run',
    warranty: '12 Months Official Warranty',
    visualType: 'keyboard',
    variants: [
      { id: 'ice', label: 'Ice Silver / Cobalt', swatch: '#C9D3DF' },
      { id: 'graphite', label: 'Graphite Slate', swatch: '#222A38' },
    ],
    specs: [
      { label: 'Layout', value: '75% (82 Keys + Knob)' },
      { label: 'Chassis', value: '6063 CNC Aluminum' },
      { label: 'Modes', value: '2.4GHz · BT 5.3 · Wired' },
      { label: 'Switches', value: 'Pre-Lubed Tactile' },
      { label: 'Battery', value: '4,000 mAh Li-Po' },
    ],
  },
  {
    id: 'glide-pro-mouse',
    sku: 'MSI-WS-209',
    name: 'Glide Pro Ergonomic Mouse',
    brand: 'Axis Foundry',
    category: 'Workspace',
    price: 7600,
    summary: '30K optical sensor · 4,000Hz polling · Magnesium scroll wheel',
    description:
      'Sculpted lightweight chassis built for long creative and engineering sessions. Zero-lag wireless tracking glides effortlessly on glass or matte desk pads with silent tactile side switches.',
    availability: 'In Stock',
    warranty: '12 Months Official Warranty',
    visualType: 'mouse',
    variants: [
      { id: 'obsidian', label: 'Matte Black', swatch: '#1E2531' },
      { id: 'arctic', label: 'Arctic White', swatch: '#E7EDF4' },
      { id: 'cobalt', label: 'Cobalt Accent', swatch: '#0B63CE' },
    ],
    specs: [
      { label: 'Sensor', value: '30,000 DPI Glass Track' },
      { label: 'Polling Rate', value: '1,000Hz / 4,000Hz' },
      { label: 'Battery', value: '90 hrs Continuous' },
      { label: 'Weight', value: '56 g Balanced' },
      { label: 'Connectivity', value: '2.4GHz · BT · USB-C' },
    ],
  },
];

const orders: OrderRecord[] = [];

// ---------------------------------------------------------------------------
// Secure Admin Authentication (scrypt + timingSafeEqual + opaque Bearer tokens)
// ---------------------------------------------------------------------------

interface StoredCredential {
  email: string;
  salt: string;
  hash: string;
}

interface AdminSession {
  token: string;
  email: string;
  expiresAt: number;
}

const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const sessions = new Map<string, AdminSession>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

let claimedCredential: StoredCredential | null = null;

function hashPassword(password: string, saltHex: string): string {
  return crypto.scryptSync(password, Buffer.from(saltHex, 'hex'), 64).toString('hex');
}

function createCredential(email: string, password: string): StoredCredential {
  const salt = crypto.randomBytes(16).toString('hex');
  return {
    email: email.trim().toLowerCase(),
    salt,
    hash: hashPassword(password, salt),
  };
}

function verifyPassword(password: string, cred: StoredCredential): boolean {
  const candidate = Buffer.from(hashPassword(password, cred.salt), 'hex');
  const expected = Buffer.from(cred.hash, 'hex');
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function getEnvAdminCredential(): StoredCredential | null {
  const envEmail = process.env.ADMIN_EMAIL?.trim();
  const envPassword = process.env.ADMIN_PASSWORD;
  if (!envPassword || envPassword.length === 0) return null;
  const effectiveEmail = envEmail && envEmail.length > 0 ? envEmail : 'admin@msisagor.local';
  return createCredential(effectiveEmail, envPassword);
}

function getActiveAdminCredential(): { credential: StoredCredential; source: 'env' | 'claimed' } | null {
  const envCred = getEnvAdminCredential();
  if (envCred) return { credential: envCred, source: 'env' };
  if (claimedCredential) return { credential: claimedCredential, source: 'claimed' };
  return null;
}

function cleanExpiredSessions(): void {
  const now = Date.now();
  for (const [token, session] of sessions.entries()) {
    if (session.expiresAt <= now) {
      sessions.delete(token);
    }
  }
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice('Bearer '.length).trim();
  return token.length > 0 ? token : null;
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    return true;
  }
  return existing.count < 10;
}

function recordFailedLogin(ip: string): void {
  const now = Date.now();
  const windowMs = 15 * 60 * 1000;
  const existing = loginAttempts.get(ip);
  if (!existing || existing.resetAt <= now) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
    return;
  }
  existing.count += 1;
}

function clearLoginAttempts(ip: string): void {
  loginAttempts.delete(ip);
}

interface AuthedRequest extends Request {
  adminEmail?: string;
}

function requireAdmin(req: AuthedRequest, res: Response, next: NextFunction): void {
  cleanExpiredSessions();
  const token = extractBearerToken(req);
  if (!token) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const session = sessions.get(token);
  if (!session || session.expiresAt <= Date.now()) {
    sessions.delete(token);
    res.status(401).json({ error: 'Session expired. Please sign in again.' });
    return;
  }
  req.adminEmail = session.email;
  next();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

const VALID_CATEGORIES = new Set<ProductCategory>(['Audio', 'Wearables', 'Charging', 'Workspace']);
const VALID_AVAILABILITY = new Set<Product['availability']>([
  'In Stock',
  'Limited Run',
  'Out of Stock',
]);
const VALID_VISUALS = new Set<ProductVisualType>([
  'headphones',
  'earbuds',
  'speaker',
  'watch',
  'band',
  'powerbank',
  'gancharger',
  'keyboard',
  'mouse',
]);
const VALID_ORDER_STATUSES = new Set<OrderStatus>([
  'Pending Wallet Verification',
  'Confirmed — Preparing Dispatch',
  'Shipped',
  'Delivered',
  'Cancelled',
]);
const VALID_PAYMENT_METHODS = new Set<PaymentMethod>(['bkash', 'nagad', 'card', 'cod']);

function sanitizeString(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

// ---------------------------------------------------------------------------
// Express App Setup
// ---------------------------------------------------------------------------

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

app.use((_req: Request, res: Response, next: NextFunction) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '512kb' }));

// Public Storefront Endpoints
app.get('/api/products', (_req: Request, res: Response) => {
  res.json({ products, settings: storeSettings });
});

app.get('/api/settings', (_req: Request, res: Response) => {
  res.json({ settings: storeSettings });
});

app.post('/api/orders', (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown> | undefined;
  if (!body || typeof body !== 'object') {
    res.status(400).json({ error: 'Invalid order payload.' });
    return;
  }

  const rawCustomer = body.customer as Record<string, unknown> | undefined;
  const rawPayment = body.payment as Record<string, unknown> | undefined;
  const rawItems = body.items;

  if (!rawCustomer || !rawPayment || !Array.isArray(rawItems) || rawItems.length === 0) {
    res.status(400).json({ error: 'Customer details, payment info, and cart items are required.' });
    return;
  }

  const fullName = sanitizeString(rawCustomer.fullName, 120);
  const phone = sanitizeString(rawCustomer.phone, 32);
  const email = sanitizeString(rawCustomer.email, 160);
  const address = sanitizeString(rawCustomer.address, 260);
  const city = sanitizeString(rawCustomer.city, 80) || 'Dhaka';
  const zone: DeliveryZone = rawCustomer.zone === 'outside' ? 'outside' : 'dhaka';
  const notes = sanitizeString(rawCustomer.notes, 300);

  if (fullName.length < 2 || phone.replace(/[^\d+]/g, '').length < 10 || address.length < 6) {
    res.status(400).json({ error: 'Please provide valid name, phone number, and delivery address.' });
    return;
  }

  const method = rawPayment.method as PaymentMethod;
  if (!VALID_PAYMENT_METHODS.has(method)) {
    res.status(400).json({ error: 'Invalid payment method.' });
    return;
  }

  let walletNumber: string | undefined;
  let transactionId: string | undefined;
  let cardHolder: string | undefined;
  let cardLast4: string | undefined;

  if (method === 'bkash' || method === 'nagad') {
    walletNumber = sanitizeString(rawPayment.walletNumber, 32);
    transactionId = sanitizeString(rawPayment.transactionId, 48).toUpperCase();
    if (walletNumber.replace(/\D/g, '').length < 10 || transactionId.length < 5) {
      res.status(400).json({ error: 'Valid sender wallet number and transaction ID are required.' });
      return;
    }
  } else if (method === 'card') {
    cardHolder = sanitizeString(rawPayment.cardHolder, 120);
    cardLast4 = sanitizeString(rawPayment.cardLast4, 4).replace(/\D/g, '');
    if (!cardHolder || cardLast4.length !== 4) {
      res.status(400).json({ error: 'Cardholder name and valid card digits are required.' });
      return;
    }
  }

  // Authoritative server-side price calculation from current catalog
  const resolvedItems: OrderRecord['items'] = [];
  for (const rawItem of rawItems) {
    if (!rawItem || typeof rawItem !== 'object') continue;
    const itemObj = rawItem as Record<string, unknown>;
    const productId = sanitizeString(itemObj.productId, 80);
    const variantId = sanitizeString(itemObj.variantId, 80);
    const qty = Number(itemObj.quantity);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) {
      res.status(400).json({ error: 'Invalid item quantity.' });
      return;
    }
    const product = products.find((p) => p.id === productId);
    if (!product) {
      res.status(400).json({ error: 'One or more products are no longer available.' });
      return;
    }
    const variant = product.variants.find((v) => v.id === variantId) ?? product.variants[0];
    const unitPrice = product.price + (variant.priceDelta ?? 0);
    resolvedItems.push({
      productId: product.id,
      sku: product.sku,
      name: product.name,
      variantLabel: variant.label,
      unitPrice,
      quantity: qty,
    });
  }

  if (resolvedItems.length === 0) {
    res.status(400).json({ error: 'Order must contain at least one valid item.' });
    return;
  }

  const subtotal = resolvedItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const shippingFee =
    subtotal >= storeSettings.freeShippingThreshold
      ? 0
      : zone === 'dhaka'
      ? storeSettings.dhakaShippingFee
      : storeSettings.outsideShippingFee;
  const total = subtotal + shippingFee;

  const order: OrderRecord = {
    id: `MSI-${new Date().getFullYear()}-${String(crypto.randomInt(1000, 9999))}`,
    createdAt: new Date().toISOString(),
    status:
      method === 'bkash' || method === 'nagad'
        ? 'Pending Wallet Verification'
        : 'Confirmed — Preparing Dispatch',
    customer: { fullName, phone, email, address, city, zone, notes },
    payment: { method, walletNumber, transactionId, cardHolder, cardLast4 },
    items: resolvedItems,
    subtotal,
    shippingFee,
    total,
  };

  orders.unshift(order);
  res.status(201).json({ order });
});

// Admin Authentication Endpoints
app.get('/api/admin/auth/status', (req: Request, res: Response) => {
  cleanExpiredSessions();
  const activeCred = getActiveAdminCredential();
  const token = extractBearerToken(req);
  const session = token ? sessions.get(token) : undefined;
  const authenticated = Boolean(session && session.expiresAt > Date.now());

  res.json({
    needsSetup: activeCred === null,
    credentialSource: activeCred?.source ?? null,
    configuredEmailHint: activeCred?.source === 'env' ? activeCred.credential.email : undefined,
    authenticated,
    email: authenticated && session ? session.email : undefined,
  });
});

app.post('/api/admin/setup', (req: Request, res: Response) => {
  if (getActiveAdminCredential() !== null) {
    res.status(403).json({ error: 'Admin account is already configured.' });
    return;
  }

  const body = req.body as Record<string, unknown> | undefined;
  const email = sanitizeString(body?.email, 160).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';

  if (!isValidEmail(email)) {
    res.status(400).json({ error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6 || password.length > 128) {
    res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    return;
  }

  claimedCredential = createCredential(email, password);
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    token,
    email: claimedCredential.email,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  res.status(201).json({ token, email: claimedCredential.email });
});

app.post('/api/admin/login', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes and try again.' });
    return;
  }

  const active = getActiveAdminCredential();
  if (!active) {
    res.status(400).json({ error: 'Admin account has not been set up yet.' });
    return;
  }

  const body = req.body as Record<string, unknown> | undefined;
  const email = sanitizeString(body?.email, 160).toLowerCase();
  const password = typeof body?.password === 'string' ? body.password : '';

  const emailMatches = email === active.credential.email;
  const passwordMatches = verifyPassword(password, active.credential);

  if (!emailMatches || !passwordMatches) {
    recordFailedLogin(ip);
    res.status(401).json({ error: 'Invalid email or password.' });
    return;
  }

  clearLoginAttempts(ip);
  cleanExpiredSessions();
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, {
    token,
    email: active.credential.email,
    expiresAt: Date.now() + SESSION_TTL_MS,
  });

  res.json({ token, email: active.credential.email });
});

app.post('/api/admin/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

// Protected Admin Data & Mutations
app.get('/api/admin/overview', requireAdmin, (req: AuthedRequest, res: Response) => {
  const activeOrders = orders.filter((o) => o.status !== 'Cancelled');
  const totalRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);
  const pendingVerification = orders.filter((o) => o.status === 'Pending Wallet Verification').length;
  const readyToShip = orders.filter((o) => o.status === 'Confirmed — Preparing Dispatch').length;
  const inStockProducts = products.filter((p) => p.availability !== 'Out of Stock').length;

  res.json({
    adminEmail: req.adminEmail,
    metrics: {
      totalRevenue,
      totalOrders: orders.length,
      pendingVerification,
      readyToShip,
      totalProducts: products.length,
      inStockProducts,
    },
    products,
    orders,
    settings: storeSettings,
  });
});

app.get('/api/admin/orders', requireAdmin, (_req: Request, res: Response) => {
  res.json({ orders });
});

app.patch('/api/admin/orders/:id', requireAdmin, (req: Request, res: Response) => {
  const orderId = sanitizeString(req.params.id, 64);
  const order = orders.find((o) => o.id === orderId);
  if (!order) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }

  const nextStatus = req.body?.status as OrderStatus;
  if (!VALID_ORDER_STATUSES.has(nextStatus)) {
    res.status(400).json({ error: 'Invalid order status.' });
    return;
  }

  order.status = nextStatus;
  res.json({ order });
});

app.delete('/api/admin/orders/:id', requireAdmin, (req: Request, res: Response) => {
  const orderId = sanitizeString(req.params.id, 64);
  const index = orders.findIndex((o) => o.id === orderId);
  if (index === -1) {
    res.status(404).json({ error: 'Order not found.' });
    return;
  }
  orders.splice(index, 1);
  res.json({ ok: true });
});

app.post('/api/admin/products', requireAdmin, (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown> | undefined;
  const name = sanitizeString(body?.name, 120);
  const brand = sanitizeString(body?.brand, 80);
  const sku = sanitizeString(body?.sku, 40).toUpperCase();
  const category = body?.category as ProductCategory;
  const price = Number(body?.price);
  const summary = sanitizeString(body?.summary, 180);
  const description = sanitizeString(body?.description, 800);
  const availability = (body?.availability as Product['availability']) || 'In Stock';
  const warranty = sanitizeString(body?.warranty, 80) || '12 Months Official Warranty';
  const visualType = (body?.visualType as ProductVisualType) || 'headphones';
  const featured = Boolean(body?.featured);

  if (!name || !brand || !sku || !VALID_CATEGORIES.has(category)) {
    res.status(400).json({ error: 'Name, brand, SKU, and valid category are required.' });
    return;
  }
  if (!Number.isFinite(price) || price <= 0 || price > 10_000_000) {
    res.status(400).json({ error: 'Please enter a valid positive price.' });
    return;
  }
  if (!VALID_AVAILABILITY.has(availability) || !VALID_VISUALS.has(visualType)) {
    res.status(400).json({ error: 'Invalid availability status or product visual type.' });
    return;
  }

  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48);
  const id = `${slug || 'gadget'}-${crypto.randomInt(100, 999)}`;

  const newProduct: Product = {
    id,
    sku,
    name,
    brand,
    category,
    price: Math.round(price),
    summary: summary || `${brand} · ${category}`,
    description: description || summary || `${name} by ${brand}.`,
    availability,
    warranty,
    visualType,
    featured,
    variants: [
      { id: 'obsidian', label: 'Obsidian Slate', swatch: '#1E2532' },
      { id: 'silver', label: 'Arctic Silver', swatch: '#CBD4DF' },
      { id: 'cobalt', label: 'Cobalt Blue', swatch: '#0B63CE' },
    ],
    specs: [
      { label: 'Brand', value: brand },
      { label: 'Category', value: category },
      { label: 'Warranty', value: warranty },
      { label: 'SKU', value: sku },
    ],
  };

  products.unshift(newProduct);
  res.status(201).json({ product: newProduct });
});

app.put('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const id = sanitizeString(req.params.id, 80);
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }

  const current = products[index];
  const body = req.body as Record<string, unknown> | undefined;
  if (!body) {
    res.status(400).json({ error: 'Invalid update payload.' });
    return;
  }

  const nextName = body.name !== undefined ? sanitizeString(body.name, 120) : current.name;
  const nextBrand = body.brand !== undefined ? sanitizeString(body.brand, 80) : current.brand;
  const nextSku = body.sku !== undefined ? sanitizeString(body.sku, 40).toUpperCase() : current.sku;
  const nextCategory = (body.category as ProductCategory) ?? current.category;
  const nextPrice = body.price !== undefined ? Number(body.price) : current.price;
  const nextSummary = body.summary !== undefined ? sanitizeString(body.summary, 180) : current.summary;
  const nextDescription =
    body.description !== undefined ? sanitizeString(body.description, 800) : current.description;
  const nextAvailability = (body.availability as Product['availability']) ?? current.availability;
  const nextWarranty = body.warranty !== undefined ? sanitizeString(body.warranty, 80) : current.warranty;
  const nextVisual = (body.visualType as ProductVisualType) ?? current.visualType;
  const nextFeatured = body.featured !== undefined ? Boolean(body.featured) : current.featured;

  if (!nextName || !nextBrand || !nextSku || !VALID_CATEGORIES.has(nextCategory)) {
    res.status(400).json({ error: 'Invalid product fields.' });
    return;
  }
  if (!Number.isFinite(nextPrice) || nextPrice <= 0 || nextPrice > 10_000_000) {
    res.status(400).json({ error: 'Invalid product price.' });
    return;
  }
  if (!VALID_AVAILABILITY.has(nextAvailability) || !VALID_VISUALS.has(nextVisual)) {
    res.status(400).json({ error: 'Invalid availability or visual type.' });
    return;
  }

  const updated: Product = {
    ...current,
    name: nextName,
    brand: nextBrand,
    sku: nextSku,
    category: nextCategory,
    price: Math.round(nextPrice),
    summary: nextSummary,
    description: nextDescription,
    availability: nextAvailability,
    warranty: nextWarranty,
    visualType: nextVisual,
    featured: nextFeatured,
  };

  products[index] = updated;
  res.json({ product: updated });
});

app.delete('/api/admin/products/:id', requireAdmin, (req: Request, res: Response) => {
  const id = sanitizeString(req.params.id, 80);
  const index = products.findIndex((p) => p.id === id);
  if (index === -1) {
    res.status(404).json({ error: 'Product not found.' });
    return;
  }
  products.splice(index, 1);
  res.json({ ok: true });
});

app.put('/api/admin/settings', requireAdmin, (req: Request, res: Response) => {
  const body = req.body as Record<string, unknown> | undefined;
  if (!body) {
    res.status(400).json({ error: 'Invalid settings payload.' });
    return;
  }

  const name = sanitizeString(body.name, 80);
  const whatsappDisplay = sanitizeString(body.whatsappDisplay, 40);
  const whatsappNumber = sanitizeString(body.whatsappNumber, 24).replace(/\D/g, '');
  const merchantNumber = sanitizeString(body.merchantNumber, 32);
  const location = sanitizeString(body.location, 100);
  const freeShippingThreshold = Number(body.freeShippingThreshold);
  const dhakaShippingFee = Number(body.dhakaShippingFee);
  const outsideShippingFee = Number(body.outsideShippingFee);

  if (!name || !whatsappDisplay || whatsappNumber.length < 8) {
    res.status(400).json({ error: 'Store name and valid WhatsApp number are required.' });
    return;
  }
  if (
    !Number.isFinite(freeShippingThreshold) ||
    freeShippingThreshold < 0 ||
    !Number.isFinite(dhakaShippingFee) ||
    dhakaShippingFee < 0 ||
    !Number.isFinite(outsideShippingFee) ||
    outsideShippingFee < 0
  ) {
    res.status(400).json({ error: 'Shipping values must be non-negative numbers.' });
    return;
  }

  storeSettings.name = name;
  storeSettings.whatsappDisplay = whatsappDisplay;
  storeSettings.whatsappNumber = whatsappNumber;
  storeSettings.merchantNumber = merchantNumber || storeSettings.merchantNumber;
  storeSettings.location = location || storeSettings.location;
  storeSettings.freeShippingThreshold = Math.round(freeShippingThreshold);
  storeSettings.dhakaShippingFee = Math.round(dhakaShippingFee);
  storeSettings.outsideShippingFee = Math.round(outsideShippingFee);

  res.json({ settings: storeSettings });
});

// Unknown API routes return clean JSON 404
app.use('/api', (_req: Request, res: Response) => {
  res.status(404).json({ error: 'Endpoint not found.' });
});

// ---------------------------------------------------------------------------
// Vite Dev Middleware or Production Static Serving (SPA fallback for /admin)
// ---------------------------------------------------------------------------

async function startServer(): Promise<void> {
  if (isProduction) {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get(/.*/, (_req: Request, res: Response) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send('Build output not found. Run npm run build first.');
      }
    });
  } else {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`M.S.I Sagor server listening on http://localhost:${PORT}`);
  });
}

void startServer();
