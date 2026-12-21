import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useEffect } from 'react';
import { PRODUCTS, STORE_INFO, formatBDT } from '../data/products';
import type { CartItem, Product, StoreSettings } from '../types';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  products?: Product[];
  settings?: StoreSettings;
  onClose: () => void;
  onUpdateQuantity: (productId: string, variantId: string, delta: number) => void;
  onRemoveItem: (productId: string, variantId: string) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  products = PRODUCTS,
  settings = STORE_INFO,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const resolvedItems = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
      const unitPrice = product.price + (variant.priceDelta ?? 0);
      return {
        ...item,
        product,
        variant,
        unitPrice,
        lineTotal: unitPrice * item.quantity,
      };
    })
    .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

  const subtotal = resolvedItems.reduce((sum, entry) => sum + entry.lineTotal, 0);
  const qualifiesForFreeShipping = subtotal >= settings.freeShippingThreshold;
  const remainingForFree = Math.max(0, settings.freeShippingThreshold - subtotal);
  const estimatedShipping = subtotal === 0 ? 0 : qualifiesForFreeShipping ? 0 : settings.dhakaShippingFee;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-in absolute inset-0 bg-[#0C1322]/40 backdrop-blur-[2px]"
      />

      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F2] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-lg font-bold text-[#0C1322]">Shopping Cart</h2>
            <span className="font-mono text-xs tabular-nums text-[#5B677B]">
              ({resolvedItems.reduce((n, item) => n + item.quantity, 0)})
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping cart"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F2] text-[#334155] transition-colors hover:bg-[#F3F6FA] hover:text-[#0C1322] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Free shipping indicator */}
        {resolvedItems.length > 0 && (
          <div className="border-b border-[#EEF2F7] bg-[#F8FAFD] px-6 py-3">
            <p className="text-xs text-[#334155]">
              {qualifiesForFreeShipping ? (
                <span className="font-medium text-[#0B63CE]">
                  Your order qualifies for free nationwide delivery.
                </span>
              ) : (
                <>
                  Add{' '}
                  <span className="font-mono font-semibold tabular-nums text-[#0C1322]">
                    {formatBDT(remainingForFree)}
                  </span>{' '}
                  more for free nationwide delivery.
                </>
              )}
            </p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E2E8F2]">
              <div
                className="h-full rounded-full bg-[#0B63CE] transition-all duration-300"
                style={{
                  width: `${Math.min(100, (subtotal / Math.max(1, settings.freeShippingThreshold)) * 100)}%`,
                }}
              />
            </div>
          </div>
        )}

        {/* Items list */}
        <div className="clean-scroll flex-1 overflow-y-auto px-6 py-4">
          {resolvedItems.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F3F6FA] text-[#64748B]">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-base font-semibold text-[#0C1322]">
                Your cart is empty
              </p>
              <p className="mt-1.5 max-w-[260px] text-sm text-[#5B677B]">
                Explore flagship audio, wearables, power systems, and workspace tools to get started.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 inline-flex h-10 items-center justify-center rounded-lg bg-[#0C1322] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#0B63CE] cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="divide-y divide-[#EEF2F7]">
              {resolvedItems.map((entry) => (
                <li key={`${entry.productId}-${entry.variantId}`} className="flex gap-4 py-4">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-[#E2E8F2]">
                    <ProductVisual
                      type={entry.product.visualType}
                      accentHex={entry.variant.swatch}
                      className="h-full w-full"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate font-display text-sm font-semibold text-[#0C1322]">
                          {entry.product.name}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5B677B]">{entry.variant.label}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(entry.productId, entry.variantId)}
                        aria-label={`Remove ${entry.product.name}`}
                        className="shrink-0 p-1 text-[#64748B] transition-colors hover:text-[#DC2626] cursor-pointer"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="inline-flex h-8 items-center rounded-md border border-[#DCE4F0] bg-[#F8FAFD]">
                        <button
                          type="button"
                          aria-label={`Decrease quantity of ${entry.product.name}`}
                          onClick={() => onUpdateQuantity(entry.productId, entry.variantId, -1)}
                          className="flex h-full w-8 items-center justify-center text-[#334155] hover:text-[#0C1322] cursor-pointer"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-7 text-center font-mono text-xs font-semibold tabular-nums text-[#0C1322]">
                          {entry.quantity}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase quantity of ${entry.product.name}`}
                          onClick={() => onUpdateQuantity(entry.productId, entry.variantId, 1)}
                          className="flex h-full w-8 items-center justify-center text-[#334155] hover:text-[#0C1322] cursor-pointer"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      <span className="font-mono text-sm font-semibold tabular-nums text-[#0C1322]">
                        {formatBDT(entry.lineTotal)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Footer Totals */}
        {resolvedItems.length > 0 && (
          <div className="border-t border-[#E2E8F2] bg-[#F8FAFD] px-6 py-5">
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between text-[#4B586E]">
                <span>Subtotal</span>
                <span className="font-mono font-medium tabular-nums text-[#0C1322]">
                  {formatBDT(subtotal)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[#4B586E]">
                <span>Estimated Delivery</span>
                <span className="font-mono text-xs font-medium tabular-nums text-[#0C1322]">
                  {estimatedShipping === 0 ? 'Free' : `From ${formatBDT(estimatedShipping)}`}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#E2E8F2] pt-3 text-base font-semibold text-[#0C1322]">
                <span>Total</span>
                <span className="font-mono tabular-nums">
                  {formatBDT(subtotal + estimatedShipping)}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="mt-4 inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#0B63CE] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#084EA6] cursor-pointer"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
