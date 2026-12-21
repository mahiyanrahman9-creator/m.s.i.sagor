import { Plus } from 'lucide-react';
import { useState } from 'react';
import { formatBDT } from '../data/products';
import type { Product } from '../types';
import { ProductVisual } from './ProductVisual';

interface ProductCardProps {
  product: Product;
  onSelect: (product: Product, variantId: string) => void;
  onQuickAdd: (product: Product, variantId: string) => void;
}

export function ProductCard({ product, onSelect, onQuickAdd }: ProductCardProps) {
  const [selectedVariantId, setSelectedVariantId] = useState(product.variants[0].id);
  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? product.variants[0];
  const finalPrice = product.price + (activeVariant.priceDelta ?? 0);

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-[#E2E8F2] bg-white transition-all duration-200 hover:-translate-y-[2px] hover:shadow-[0_12px_28px_-14px_rgba(12,19,34,0.16)]">
      {/* Uniform 4:3 Studio Visual Stage */}
      <button
        type="button"
        onClick={() => onSelect(product, activeVariant.id)}
        className="block w-full overflow-hidden text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#0B63CE] cursor-pointer"
        aria-label={`View details for ${product.name}`}
      >
        <div className="aspect-[4/3] w-full overflow-hidden">
          <ProductVisual
            type={product.visualType}
            accentHex={activeVariant.swatch}
            className="h-full w-full transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      </button>

      {/* Identical field order across cards */}
      <div className="flex flex-1 flex-col p-5">
        {/* Quiet unboxed metadata line */}
        <div className="flex items-center justify-between gap-2 text-xs text-[#5B677B]">
          <span className="truncate">{product.brand}</span>
          <span className="shrink-0 font-medium text-[#4B586E]">{product.availability}</span>
        </div>

        {/* Product title */}
        <button
          type="button"
          onClick={() => onSelect(product, activeVariant.id)}
          className="mt-2 text-left font-display text-base font-semibold leading-snug text-[#0C1322] transition-colors hover:text-[#0B63CE] cursor-pointer"
        >
          {product.name}
        </button>

        {/* Short spec summary */}
        <p className="mt-1.5 line-clamp-1 text-sm text-[#4B586E]">{product.summary}</p>

        {/* Swatch selector row */}
        <div className="mt-4 mb-5 flex items-center gap-2">
          {product.variants.map((variant) => {
            const isSelected = variant.id === activeVariant.id;
            return (
              <button
                key={variant.id}
                type="button"
                onClick={() => setSelectedVariantId(variant.id)}
                title={variant.label}
                aria-label={`Select ${variant.label} finish`}
                aria-pressed={isSelected}
                className={`h-5 w-5 rounded-full border transition-transform cursor-pointer ${
                  isSelected
                    ? 'scale-110 border-[#0B63CE] ring-2 ring-[#0B63CE]/25'
                    : 'border-[#CBD5E1] hover:scale-105'
                }`}
                style={{ backgroundColor: variant.swatch }}
              />
            );
          })}
          <span className="ml-1 text-xs text-[#64748B] truncate">{activeVariant.label}</span>
        </div>

        {/* Price baseline aligned at bottom */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#EEF2F7] pt-4">
          <span className="font-mono text-[15px] font-semibold tabular-nums text-[#0C1322]">
            {formatBDT(finalPrice)}
          </span>

          <button
            type="button"
            disabled={product.availability === 'Out of Stock'}
            onClick={() => onQuickAdd(product, activeVariant.id)}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#D4DEEC] bg-[#F8FAFD] px-3.5 text-xs font-semibold text-[#0C1322] transition-colors hover:border-[#0B63CE] hover:bg-[#0B63CE] hover:text-white disabled:border-[#E2E8F2] disabled:bg-[#F1F5F9] disabled:text-[#94A3B8] disabled:hover:bg-[#F1F5F9] whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            {product.availability === 'Out of Stock' ? (
              <span>Unavailable</span>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>Add</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
