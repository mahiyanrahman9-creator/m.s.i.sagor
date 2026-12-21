import type { Product, ProductCategory } from '../types';

export const STORE_INFO = {
  name: 'M.S.I Sagor',
  whatsappDisplay: '+880 1971-100003',
  whatsappNumber: '8801971100003',
  merchantNumber: '01971-100003',
  heroVideoUrl: '/assets/aistudio/istockphoto-1315374930-640_adpp_is_14a2e14f.mp4',
  location: 'Dhaka, Bangladesh',
  freeShippingThreshold: 15000,
  dhakaShippingFee: 80,
  outsideShippingFee: 150,
} as const;

export const CATEGORIES: Array<'All' | ProductCategory> = [
  'All',
  'Audio',
  'Wearables',
  'Charging',
  'Workspace',
];

export function formatBDT(amount: number): string {
  return `৳${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${STORE_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export const PRODUCTS: Product[] = [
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
