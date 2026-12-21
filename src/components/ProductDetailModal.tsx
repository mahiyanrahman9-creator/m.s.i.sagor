import { MessageCircle, Minus, Plus, ShieldCheck, Truck, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { STORE_INFO, buildWhatsAppUrl, formatBDT } from '../data/products';
import type { Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  initialVariantId?: string;
  onClose: () => void;
  onAddToCart: (product: Product, variantId: string, quantity: number, openCheckout?: boolean) => void;
}

export function ProductDetailModal({
  product,
  initialVariantId,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(
    initialVariantId || product?.variants[0]?.id || ''
  );
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    if (product) {
      setSelectedVariantId(initialVariantId || product.variants[0].id);
      setQuantity(1);
    }
  }, [product, initialVariantId]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const unitPrice = product.price + (activeVariant.priceDelta ?? 0);
  const whatsappHref = buildWhatsAppUrl(
    `Hello ${STORE_INFO.name}, I have a question about ${product.name} (${activeVariant.label}, SKU: ${product.sku}, ${formatBDT(unitPrice)}).`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-in absolute inset-0 bg-[#0C1322]/45 backdrop-blur-[2px]"
      />

      <div className="animate-modal-in relative z-10 flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xl md:grid md:grid-cols-12">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#E2E8F2] bg-white/95 text-[#334155] transition-colors hover:bg-[#F3F6FA] hover:text-[#0C1322] cursor-pointer"
        >
          <X className="h-4 w-4" />
        </button>

        {/* Left: Studio Product Stage */}
        <div className="flex flex-col justify-between bg-[#F4F7FB] md:col-span-6">
          <div className="aspect-[4/3] w-full md:aspect-auto md:flex-1">
            <ProductVisual
              type={product.visualType}
              accentHex={activeVariant.swatch}
              className="h-full w-full"
            />
          </div>
          <div className="flex items-center justify-between border-t border-[#E2E8F2] px-6 py-4 text-xs text-[#4B586E]">
            <span className="font-mono tabular-nums">SKU {product.sku}</span>
            <span>{product.warranty}</span>
          </div>
        </div>

        {/* Right: Contiguous Purchase Module */}
        <div className="clean-scroll flex flex-col overflow-y-auto p-6 sm:p-8 md:col-span-6">
          <p className="text-xs font-medium text-[#4B586E]">
            <span>{product.brand}</span>
            <span className="mx-2 text-[#94A3B8]" aria-hidden="true">·</span>
            <span>{product.category}</span>
            <span className="mx-2 text-[#94A3B8]" aria-hidden="true">·</span>
            <span className="text-[#0B63CE]">{product.availability}</span>
          </p>

          <h2
            id="pdp-title"
            className="mt-2 font-display text-2xl font-bold leading-tight tracking-tight text-[#0C1322]"
          >
            {product.name}
          </h2>

          <p className="mt-3 font-mono text-2xl font-semibold tabular-nums text-[#0C1322]">
            {formatBDT(unitPrice)}
          </p>

          <p className="mt-4 text-sm leading-relaxed text-[#4B586E]">{product.description}</p>

          {/* Finish Variant Selector */}
          <div className="mt-6">
            <span className="text-xs font-medium text-[#4B586E]">
              Finish: <span className="text-[#0C1322]">{activeVariant.label}</span>
            </span>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.variants.map((variant) => {
                const isSelected = variant.id === activeVariant.id;
                return (
                  <button
                    key={variant.id}
                    type="button"
                    onClick={() => setSelectedVariantId(variant.id)}
                    className={`inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      isSelected
                        ? 'border-[#0B63CE] bg-[#0B63CE]/6 text-[#084EA6]'
                        : 'border-[#DCE4F0] bg-white text-[#334155] hover:border-[#B8C6DA]'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-black/15"
                      style={{ backgroundColor: variant.swatch }}
                    />
                    <span>{variant.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Quantity + Primary CTAs */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex h-11 items-center rounded-lg border border-[#DCE4F0] bg-[#F8FAFD]">
              <button
                type="button"
                aria-label="Decrease quantity"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-full w-10 items-center justify-center text-[#334155] hover:text-[#0C1322] cursor-pointer"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-8 text-center font-mono text-sm font-semibold tabular-nums text-[#0C1322]">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                className="flex h-full w-10 items-center justify-center text-[#334155] hover:text-[#0C1322] cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>

            <button
              type="button"
              disabled={product.availability === 'Out of Stock'}
              onClick={() => {
                onAddToCart(product, activeVariant.id, quantity, false);
                onClose();
              }}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-lg bg-[#0B63CE] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#084EA6] disabled:bg-[#CBD5E1] disabled:text-[#64748B] whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              {product.availability === 'Out of Stock' ? 'Out of Stock' : 'Add to Cart'}
            </button>
          </div>

          <div className="mt-2.5 flex items-center gap-2.5">
            <button
              type="button"
              disabled={product.availability === 'Out of Stock'}
              onClick={() => {
                onAddToCart(product, activeVariant.id, quantity, true);
                onClose();
              }}
              className="inline-flex h-10 flex-1 items-center justify-center rounded-lg border border-[#0C1322] bg-white px-4 text-xs font-semibold text-[#0C1322] transition-colors hover:bg-[#0C1322] hover:text-white disabled:border-[#E2E8F2] disabled:text-[#94A3B8] disabled:hover:bg-white whitespace-nowrap cursor-pointer disabled:cursor-not-allowed"
            >
              Buy Now
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-[#DCE4F0] bg-[#F8FAFD] px-4 text-xs font-semibold text-[#0C1322] transition-colors hover:border-[#0B63CE] hover:text-[#0B63CE] whitespace-nowrap shrink-0"
            >
              <MessageCircle className="h-3.5 w-3.5 text-[#0B63CE]" />
              <span>WhatsApp</span>
            </a>
          </div>

          {/* Technical Specifications Table */}
          <div className="mt-7 border-t border-[#E2E8F2] pt-5">
            <h3 className="font-display text-sm font-semibold text-[#0C1322]">Specifications</h3>
            <dl className="mt-3 divide-y divide-[#EEF2F7] text-sm">
              {product.specs.map((spec) => (
                <div key={spec.label} className="flex items-center justify-between gap-4 py-2.5">
                  <dt className="text-[#5B677B]">{spec.label}</dt>
                  <dd className="text-right font-mono text-xs font-medium tabular-nums text-[#0C1322]">
                    {spec.value}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Delivery & Warranty Notes */}
          <div className="mt-5 grid grid-cols-1 gap-2.5 border-t border-[#E2E8F2] pt-4 text-xs text-[#4B586E] sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <Truck className="h-4 w-4 shrink-0 text-[#0B63CE]" />
              <span>Free delivery over {formatBDT(STORE_INFO.freeShippingThreshold)}</span>
            </div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#0B63CE]" />
              <span>Sealed official warranty</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
