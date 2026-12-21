import { ShoppingBag } from 'lucide-react';
import { STORE_INFO } from '../data/products';
import type { ProductCategory } from '../types';

interface NavbarProps {
  activeNav: 'Featured' | ProductCategory | 'Orders';
  cartCount: number;
  onSelectCategory: (category: 'All' | ProductCategory) => void;
  onOpenOrders: () => void;
  onOpenCart: () => void;
}

export function Navbar({
  activeNav,
  cartCount,
  onSelectCategory,
  onOpenOrders,
  onOpenCart,
}: NavbarProps) {
  const navItems: Array<{ label: string; action: () => void; isActive: boolean }> = [
    {
      label: 'Featured',
      action: () => onSelectCategory('All'),
      isActive: activeNav === 'Featured',
    },
    {
      label: 'Audio',
      action: () => onSelectCategory('Audio'),
      isActive: activeNav === 'Audio',
    },
    {
      label: 'Wearables',
      action: () => onSelectCategory('Wearables'),
      isActive: activeNav === 'Wearables',
    },
    {
      label: 'Charging',
      action: () => onSelectCategory('Charging'),
      isActive: activeNav === 'Charging',
    },
    {
      label: 'Orders',
      action: onOpenOrders,
      isActive: activeNav === 'Orders',
    },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#E2E8F2] bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-5 sm:px-8">
        {/* Zone 1: Single-element Brand Wordmark */}
        <button
          type="button"
          onClick={() => onSelectCategory('All')}
          className="font-display text-lg font-bold tracking-tight text-[#0C1322] whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-[#0B63CE]"
        >
          {STORE_INFO.name}
        </button>

        {/* Zone 2: 5 concise single-line nav links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {navItems.map((item) => (
            <button
              key={item.label}
              type="button"
              onClick={item.action}
              className={`relative py-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                item.isActive
                  ? 'text-[#0B63CE]'
                  : 'text-[#4B586E] hover:text-[#0C1322]'
              }`}
            >
              {item.label}
              {item.isActive && (
                <span
                  aria-hidden="true"
                  className="absolute inset-x-0 -bottom-[21px] h-[2px] bg-[#0B63CE]"
                />
              )}
            </button>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenCart}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#0C1322] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#0B63CE] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ShoppingBag className="h-4 w-4" />
            <span>Cart</span>
            <span className="font-mono tabular-nums text-white/90">({cartCount})</span>
          </button>
        </div>
      </div>
    </header>
  );
}
