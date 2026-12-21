import { MessageCircle, PackageCheck, X } from 'lucide-react';
import { useEffect } from 'react';
import { STORE_INFO, buildWhatsAppUrl, formatBDT } from '../data/products';
import type { OrderRecord } from '../types';

interface OrdersDrawerProps {
  isOpen: boolean;
  orders: OrderRecord[];
  onClose: () => void;
}

export function OrdersDrawer({ isOpen, orders, onClose }: OrdersDrawerProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Order history"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-in absolute inset-0 bg-[#0C1322]/40 backdrop-blur-[2px]"
      />

      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E2E8F2] px-6 py-5">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-lg font-bold text-[#0C1322]">Your Orders</h2>
            <span className="font-mono text-xs tabular-nums text-[#5B677B]">({orders.length})</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order history"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F2] text-[#334155] hover:bg-[#F3F6FA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="clean-scroll flex-1 overflow-y-auto px-6 py-5">
          {orders.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#F3F6FA] text-[#64748B]">
                <PackageCheck className="h-6 w-6" />
              </div>
              <p className="mt-4 font-display text-base font-semibold text-[#0C1322]">
                No orders yet
              </p>
              <p className="mt-1.5 max-w-[260px] text-sm text-[#5B677B]">
                Completed orders and payment receipts will appear here for easy tracking and WhatsApp support.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const dateLabel = new Date(order.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                });
                const whatsappHref = buildWhatsAppUrl(
                  `Hello ${STORE_INFO.name}, I am checking the status of Order #${order.id} (Total: ${formatBDT(order.total)}).`
                );

                return (
                  <div
                    key={order.id}
                    className="rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-4 text-sm"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="font-mono text-xs font-semibold tabular-nums text-[#0C1322]">
                          #{order.id}
                        </p>
                        <p className="mt-0.5 text-xs text-[#5B677B]">{dateLabel}</p>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-[#0C1322]">
                        {formatBDT(order.total)}
                      </span>
                    </div>

                    <p className="mt-2.5 text-xs font-medium text-[#0B63CE]">{order.status}</p>

                    <ul className="mt-3 space-y-1 border-t border-[#E2E8F2] pt-3 text-xs text-[#334155]">
                      {order.items.map((item) => (
                        <li
                          key={`${item.productId}-${item.variantLabel}`}
                          className="flex items-center justify-between gap-2"
                        >
                          <span className="truncate">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="shrink-0 font-mono tabular-nums text-[#4B586E]">
                            {formatBDT(item.unitPrice * item.quantity)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-3 flex items-center justify-between gap-3 border-t border-[#E2E8F2] pt-3 text-xs">
                      <span className="text-[#5B677B]">
                        {order.payment.method === 'cod'
                          ? 'Cash on Delivery'
                          : order.payment.method.toUpperCase()}
                        {order.payment.transactionId ? ` · ${order.payment.transactionId}` : ''}
                      </span>
                      <a
                        href={whatsappHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-semibold text-[#0B63CE] hover:underline whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>Track</span>
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}
