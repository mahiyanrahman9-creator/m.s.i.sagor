import {
  Banknote,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Lock,
  MessageCircle,
  Smartphone,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { PRODUCTS, STORE_INFO, formatBDT } from '../data/products';
import type {
  CartItem,
  DeliveryZone,
  OrderItemSnapshot,
  OrderRecord,
  PaymentMethod,
  Product,
  StoreSettings,
} from '../types';

interface CheckoutModalProps {
  isOpen: boolean;
  items: CartItem[];
  products?: Product[];
  settings?: StoreSettings;
  onClose: () => void;
  onOrderPlaced: (order: OrderRecord) => void;
}

const PAYMENT_OPTIONS: Array<{
  id: PaymentMethod;
  label: string;
  subtitle: string;
}> = [
  { id: 'bkash', label: 'bKash', subtitle: 'Mobile wallet payment' },
  { id: 'nagad', label: 'Nagad', subtitle: 'Mobile wallet payment' },
  { id: 'card', label: 'Card', subtitle: 'Visa, Mastercard, Amex' },
  { id: 'cod', label: 'Cash on Delivery', subtitle: 'Pay when delivered' },
];

export function CheckoutModal({
  isOpen,
  items,
  products = PRODUCTS,
  settings = STORE_INFO,
  onClose,
  onOrderPlaced,
}: CheckoutModalProps) {
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Dhaka');
  const [zone, setZone] = useState<DeliveryZone>('dhaka');
  const [notes, setNotes] = useState('');
  const [method, setMethod] = useState<PaymentMethod>('bkash');

  // Wallet fields
  const [walletNumber, setWalletNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');

  // Card fields
  const [cardHolder, setCardHolder] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  const [errorMsg, setErrorMsg] = useState('');
  const [copiedMerchant, setCopiedMerchant] = useState(false);
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setErrorMsg('');
      setConfirmedOrder(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const orderItems: OrderItemSnapshot[] = items
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      const variant = product.variants.find((v) => v.id === item.variantId) ?? product.variants[0];
      return {
        productId: product.id,
        sku: product.sku,
        name: product.name,
        variantLabel: variant.label,
        unitPrice: product.price + (variant.priceDelta ?? 0),
        quantity: item.quantity,
      };
    })
    .filter((entry): entry is OrderItemSnapshot => entry !== null);

  const subtotal = orderItems.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const qualifiesFree = subtotal >= settings.freeShippingThreshold;
  const shippingFee =
    subtotal === 0
      ? 0
      : qualifiesFree
      ? 0
      : zone === 'dhaka'
      ? settings.dhakaShippingFee
      : settings.outsideShippingFee;
  const total = subtotal + shippingFee;

  const buildWaUrl = (message: string) =>
    `https://wa.me/${settings.whatsappNumber}?text=${encodeURIComponent(message)}`;

  const formatCardInput = (value: string) =>
    value
      .replace(/\D/g, '')
      .slice(0, 16)
      .replace(/(.{4})/g, '$1 ')
      .trim();

  const formatExpiryInput = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 4);
    if (digits.length <= 2) return digits;
    return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  };

  const handleCopyMerchant = async () => {
    try {
      await navigator.clipboard.writeText(settings.merchantNumber.replace(/-/g, ''));
      setCopiedMerchant(true);
      window.setTimeout(() => setCopiedMerchant(false), 1800);
    } catch {
      setCopiedMerchant(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    if (orderItems.length === 0) {
      setErrorMsg('Your cart is empty. Please add a gadget before checking out.');
      return;
    }

    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMsg('Please enter your full name.');
      return;
    }

    const cleanedPhone = phone.replace(/[^\d+]/g, '');
    if (cleanedPhone.length < 10) {
      setErrorMsg('Please enter a valid mobile number (e.g., 017XX-XXXXXX).');
      return;
    }

    if (!address.trim() || address.trim().length < 6) {
      setErrorMsg('Please enter your complete delivery address.');
      return;
    }

    if (method === 'bkash' || method === 'nagad') {
      if (walletNumber.replace(/\D/g, '').length < 10) {
        setErrorMsg(`Please enter the ${method === 'bkash' ? 'bKash' : 'Nagad'} sender mobile number.`);
        return;
      }
      if (transactionId.trim().length < 5) {
        setErrorMsg('Please enter a valid Transaction ID (TrxID) to verify payment.');
        return;
      }
    }

    if (method === 'card') {
      const digits = cardNumber.replace(/\D/g, '');
      if (!cardHolder.trim()) {
        setErrorMsg('Please enter the cardholder name.');
        return;
      }
      if (digits.length < 13 || digits.length > 16) {
        setErrorMsg('Please enter a valid 16-digit card number.');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) {
        setErrorMsg('Please enter the card expiry in MM/YY format.');
        return;
      }
      if (cardCvc.replace(/\D/g, '').length < 3) {
        setErrorMsg('Please enter a valid 3 or 4 digit security code (CVC).');
        return;
      }
    }

    setIsSubmitting(true);

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customer: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            email: email.trim(),
            address: address.trim(),
            city: city.trim() || (zone === 'dhaka' ? 'Dhaka' : 'Bangladesh'),
            zone,
            notes: notes.trim(),
          },
          payment: {
            method,
            walletNumber:
              method === 'bkash' || method === 'nagad' ? walletNumber.trim() : undefined,
            transactionId:
              method === 'bkash' || method === 'nagad'
                ? transactionId.trim().toUpperCase()
                : undefined,
            cardHolder: method === 'card' ? cardHolder.trim() : undefined,
            cardLast4:
              method === 'card' ? cardNumber.replace(/\D/g, '').slice(-4) : undefined,
          },
          items: items.map((item) => ({
            productId: item.productId,
            variantId: item.variantId,
            quantity: item.quantity,
          })),
        }),
      });

      const data = (await response.json()) as { order?: OrderRecord; error?: string };
      if (!response.ok || !data.order) {
        setErrorMsg(data.error || 'Could not place order. Please review your details and retry.');
        setIsSubmitting(false);
        return;
      }

      onOrderPlaced(data.order);
      setConfirmedOrder(data.order);
    } catch {
      setErrorMsg('Network error while submitting your order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderPaymentIcon = (id: PaymentMethod) => {
    switch (id) {
      case 'bkash':
      case 'nagad':
        return <Smartphone className="h-4 w-4" />;
      case 'card':
        return <CreditCard className="h-4 w-4" />;
      case 'cod':
        return <Banknote className="h-4 w-4" />;
    }
  };

  const buildOrderWhatsAppSummary = (order: OrderRecord) => {
    const lines = [
      `New Order — ${settings.name}`,
      `Order ID: ${order.id}`,
      `Customer: ${order.customer.fullName}`,
      `Phone: ${order.customer.phone}`,
      `Address: ${order.customer.address}, ${order.customer.city}`,
      `Payment: ${order.payment.method.toUpperCase()}${
        order.payment.transactionId ? ` (TrxID: ${order.payment.transactionId})` : ''
      }`,
      '',
      'Items:',
      ...order.items.map(
        (i) => `• ${i.name} (${i.variantLabel}) × ${i.quantity} = ${formatBDT(i.unitPrice * i.quantity)}`
      ),
      '',
      `Total: ${formatBDT(order.total)}`,
    ];
    return buildWaUrl(lines.join('\n'));
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label="Checkout"
    >
      <div
        onClick={onClose}
        className="animate-backdrop-in absolute inset-0 bg-[#0C1322]/50 backdrop-blur-[2px]"
      />

      <div className="animate-modal-in relative z-10 flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-[#DCE4F0] bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#E2E8F2] px-6 py-4 sm:px-8">
          <div className="flex items-center gap-2.5">
            <h2 className="font-display text-lg font-bold text-[#0C1322]">
              {confirmedOrder ? 'Order Confirmed' : 'Secure Checkout'}
            </h2>
            {!confirmedOrder && (
              <span className="inline-flex items-center gap-1 text-xs text-[#5B677B]">
                <Lock className="h-3.5 w-3.5" />
                Server verified
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close checkout"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F2] text-[#334155] hover:bg-[#F3F6FA] cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {confirmedOrder ? (
          <div className="clean-scroll overflow-y-auto px-6 py-8 sm:px-10">
            <div className="mx-auto max-w-xl text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#0B63CE]/10 text-[#0B63CE]">
                <CheckCircle2 className="h-8 w-8" />
              </div>
              <h3 className="mt-4 font-display text-2xl font-bold text-[#0C1322]">
                Order #{confirmedOrder.id} Confirmed
              </h3>
              <p className="mt-2 text-sm text-[#4B586E]">
                {confirmedOrder.status}. We have saved your receipt in Order History and notified our desk. Send your receipt on WhatsApp for fastest dispatch confirmation.
              </p>

              <div className="mt-7 rounded-xl border border-[#E2E8F2] bg-[#F8FAFD] p-5 text-left text-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E2E8F2] pb-3">
                  <div>
                    <p className="text-xs text-[#5B677B]">Recipient</p>
                    <p className="font-semibold text-[#0C1322]">{confirmedOrder.customer.fullName}</p>
                    <p className="font-mono text-xs text-[#4B586E]">{confirmedOrder.customer.phone}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-[#5B677B]">Payment Method</p>
                    <p className="font-semibold uppercase text-[#0C1322]">
                      {confirmedOrder.payment.method === 'cod'
                        ? 'Cash on Delivery'
                        : confirmedOrder.payment.method}
                    </p>
                    {confirmedOrder.payment.transactionId && (
                      <p className="font-mono text-xs text-[#0B63CE]">
                        TrxID: {confirmedOrder.payment.transactionId}
                      </p>
                    )}
                    {confirmedOrder.payment.cardLast4 && (
                      <p className="font-mono text-xs text-[#4B586E]">
                        •••• {confirmedOrder.payment.cardLast4}
                      </p>
                    )}
                  </div>
                </div>

                <ul className="divide-y divide-[#E2E8F2] py-2">
                  {confirmedOrder.items.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantLabel}`}
                      className="flex items-center justify-between gap-3 py-2 text-xs"
                    >
                      <span className="text-[#334155]">
                        {item.name} · {item.variantLabel} × {item.quantity}
                      </span>
                      <span className="font-mono font-medium tabular-nums text-[#0C1322]">
                        {formatBDT(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="flex items-center justify-between border-t border-[#E2E8F2] pt-3 font-semibold text-[#0C1322]">
                  <span>Total Payable</span>
                  <span className="font-mono text-base tabular-nums">
                    {formatBDT(confirmedOrder.total)}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:justify-center">
                <a
                  href={buildOrderWhatsAppSummary(confirmedOrder)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#0B63CE] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#084EA6]"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>Confirm on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="inline-flex h-11 items-center justify-center rounded-lg border border-[#DCE4F0] bg-white px-6 text-sm font-semibold text-[#0C1322] transition-colors hover:bg-[#F3F6FA] cursor-pointer"
                >
                  Back to Store
                </button>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="clean-scroll grid flex-1 grid-cols-1 overflow-y-auto md:grid-cols-12">
            {/* Left: Delivery & Payment Details */}
            <div className="space-y-6 p-6 sm:p-8 md:col-span-7">
              {errorMsg && (
                <div
                  role="alert"
                  className="rounded-lg border border-[#FECACA] bg-[#FEF2F2] px-4 py-3 text-sm font-medium text-[#991B1B]"
                >
                  {errorMsg}
                </div>
              )}

              {/* Step 1: Delivery Info */}
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0C1322]">
                  01. Delivery Details
                </h3>
                <div className="mt-3.5 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="chk-name" className="block text-xs font-medium text-[#4B586E]">
                      Full Name
                    </label>
                    <input
                      id="chk-name"
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Sagor Ahmed"
                      className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-phone" className="block text-xs font-medium text-[#4B586E]">
                      Mobile Number
                    </label>
                    <input
                      id="chk-phone"
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="01971-XXXXXX"
                      className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 font-mono text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="chk-address" className="block text-xs font-medium text-[#4B586E]">
                      Street Address
                    </label>
                    <input
                      id="chk-address"
                      type="text"
                      required
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="House, Road, Sector or Area"
                      className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="chk-zone" className="block text-xs font-medium text-[#4B586E]">
                      Delivery Zone
                    </label>
                    <select
                      id="chk-zone"
                      value={zone}
                      onChange={(e) => {
                        const next = e.target.value as DeliveryZone;
                        setZone(next);
                        if (next === 'dhaka') setCity('Dhaka');
                      }}
                      className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                    >
                      <option value="dhaka">
                        Inside Dhaka ({qualifiesFree ? 'Free' : formatBDT(settings.dhakaShippingFee)})
                      </option>
                      <option value="outside">
                        Outside Dhaka ({qualifiesFree ? 'Free' : formatBDT(settings.outsideShippingFee)})
                      </option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor="chk-city" className="block text-xs font-medium text-[#4B586E]">
                      District / City
                    </label>
                    <input
                      id="chk-city"
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Dhaka"
                      className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="chk-email" className="block text-xs font-medium text-[#4B586E]">
                      Email (Optional)
                    </label>
                    <input
                      id="chk-email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@example.com"
                      className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Step 2: Payment Method */}
              <div className="border-t border-[#EEF2F7] pt-5">
                <h3 className="font-display text-sm font-semibold text-[#0C1322]">
                  02. Payment Method
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  {PAYMENT_OPTIONS.map((opt) => {
                    const active = method === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setMethod(opt.id);
                          setErrorMsg('');
                        }}
                        className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors cursor-pointer ${
                          active
                            ? 'border-[#0B63CE] bg-[#0B63CE]/6 text-[#084EA6]'
                            : 'border-[#DCE4F0] bg-white text-[#334155] hover:border-[#B8C6DA]'
                        }`}
                      >
                        <div className="mb-1.5">{renderPaymentIcon(opt.id)}</div>
                        <span className="text-xs font-semibold leading-tight">{opt.label}</span>
                        <span className="mt-0.5 text-[11px] text-[#5B677B] leading-tight">
                          {opt.subtitle}
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Method-specific panel */}
                {(method === 'bkash' || method === 'nagad') && (
                  <div className="mt-4 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="text-xs text-[#4B586E]">
                          Send{' '}
                          <span className="font-mono font-semibold tabular-nums text-[#0C1322]">
                            {formatBDT(total)}
                          </span>{' '}
                          to {method === 'bkash' ? 'bKash' : 'Nagad'} Merchant:
                        </p>
                        <p className="mt-0.5 font-mono text-base font-semibold tabular-nums text-[#0C1322]">
                          +880 {settings.merchantNumber}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleCopyMerchant()}
                        className="inline-flex h-8 items-center gap-1.5 rounded-md border border-[#CBD5E1] bg-white px-3 text-xs font-medium text-[#0C1322] transition-colors hover:border-[#0B63CE] cursor-pointer"
                      >
                        {copiedMerchant ? <Check className="h-3.5 w-3.5 text-[#0B63CE]" /> : <Copy className="h-3.5 w-3.5" />}
                        <span>{copiedMerchant ? 'Copied' : 'Copy Number'}</span>
                      </button>
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label htmlFor="chk-wallet" className="block text-xs font-medium text-[#4B586E]">
                          Sender {method === 'bkash' ? 'bKash' : 'Nagad'} Number
                        </label>
                        <input
                          id="chk-wallet"
                          type="tel"
                          required
                          value={walletNumber}
                          onChange={(e) => setWalletNumber(e.target.value)}
                          placeholder="01XXXXXXXXX"
                          className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 font-mono text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-trx" className="block text-xs font-medium text-[#4B586E]">
                          Transaction ID (TrxID)
                        </label>
                        <input
                          id="chk-trx"
                          type="text"
                          required
                          value={transactionId}
                          onChange={(e) => setTransactionId(e.target.value.toUpperCase())}
                          placeholder="e.g. BL94X72M"
                          className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 font-mono text-sm uppercase text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {method === 'card' && (
                  <div className="mt-4 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-4 space-y-3">
                    <div>
                      <label htmlFor="chk-card-name" className="block text-xs font-medium text-[#4B586E]">
                        Cardholder Name
                      </label>
                      <input
                        id="chk-card-name"
                        type="text"
                        required
                        value={cardHolder}
                        onChange={(e) => setCardHolder(e.target.value)}
                        placeholder="Name on card"
                        className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label htmlFor="chk-card-num" className="block text-xs font-medium text-[#4B586E]">
                        Card Number
                      </label>
                      <input
                        id="chk-card-num"
                        type="text"
                        inputMode="numeric"
                        required
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                        placeholder="4532 0000 0000 0000"
                        className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 font-mono text-sm tracking-wide text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label htmlFor="chk-card-exp" className="block text-xs font-medium text-[#4B586E]">
                          Expiry (MM/YY)
                        </label>
                        <input
                          id="chk-card-exp"
                          type="text"
                          inputMode="numeric"
                          required
                          value={cardExpiry}
                          onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                          placeholder="08/29"
                          className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 font-mono text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                        />
                      </div>
                      <div>
                        <label htmlFor="chk-card-cvc" className="block text-xs font-medium text-[#4B586E]">
                          CVC
                        </label>
                        <input
                          id="chk-card-cvc"
                          type="text"
                          inputMode="numeric"
                          required
                          maxLength={4}
                          value={cardCvc}
                          onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, ''))}
                          placeholder="123"
                          className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 font-mono text-sm text-[#0C1322] focus:border-[#0B63CE] focus:outline-none"
                        />
                      </div>
                    </div>
                    <p className="text-[11px] text-[#5B677B]">
                      Only the last 4 digits are sent to the server for order reservation. Our team confirms final capture before dispatch.
                    </p>
                  </div>
                )}

                {method === 'cod' && (
                  <div className="mt-4 rounded-xl border border-[#DCE4F0] bg-[#F8FAFD] p-4 text-xs leading-relaxed text-[#4B586E]">
                    Pay{' '}
                    <span className="font-mono font-semibold tabular-nums text-[#0C1322]">
                      {formatBDT(total)}
                    </span>{' '}
                    in cash when the courier delivers your sealed package. Inside Dhaka delivery takes 24 hours; outside Dhaka takes 48–72 hours.
                  </div>
                )}

                <div className="mt-4">
                  <label htmlFor="chk-notes" className="block text-xs font-medium text-[#4B586E]">
                    Delivery Note (Optional)
                  </label>
                  <input
                    id="chk-notes"
                    type="text"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Call before arriving, preferred time window"
                    className="mt-1 h-10 w-full rounded-lg border border-[#D4DEEC] bg-white px-3 text-sm text-[#0C1322] placeholder:text-[#94A3B8] focus:border-[#0B63CE] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Right: Sticky Order Summary */}
            <div className="flex flex-col justify-between border-t border-[#E2E8F2] bg-[#F8FAFD] p-6 sm:p-8 md:col-span-5 md:border-t-0 md:border-l">
              <div>
                <h3 className="font-display text-sm font-semibold text-[#0C1322]">Order Summary</h3>
                <ul className="mt-4 divide-y divide-[#E2E8F2]">
                  {orderItems.map((item) => (
                    <li
                      key={`${item.productId}-${item.variantLabel}`}
                      className="flex items-start justify-between gap-3 py-3 text-sm"
                    >
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[#0C1322]">{item.name}</p>
                        <p className="text-xs text-[#5B677B]">
                          {item.variantLabel} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs font-semibold tabular-nums text-[#0C1322]">
                        {formatBDT(item.unitPrice * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>

                <div className="mt-4 space-y-2 border-t border-[#E2E8F2] pt-4 text-sm">
                  <div className="flex items-center justify-between text-[#4B586E]">
                    <span>Subtotal</span>
                    <span className="font-mono tabular-nums text-[#0C1322]">
                      {formatBDT(subtotal)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[#4B586E]">
                    <span>Delivery ({zone === 'dhaka' ? 'Dhaka' : 'Outside Dhaka'})</span>
                    <span className="font-mono tabular-nums text-[#0C1322]">
                      {shippingFee === 0 ? 'Free' : formatBDT(shippingFee)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between border-t border-[#E2E8F2] pt-3 text-base font-bold text-[#0C1322]">
                    <span>Total Payable</span>
                    <span className="font-mono tabular-nums">{formatBDT(total)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex h-12 w-full items-center justify-center rounded-lg bg-[#0B63CE] px-6 text-sm font-semibold text-white transition-colors hover:bg-[#084EA6] disabled:opacity-60 cursor-pointer"
                >
                  {isSubmitting ? 'Processing Order…' : `Place Order · ${formatBDT(total)}`}
                </button>
                <p className="text-center text-xs text-[#5B677B]">
                  Questions? WhatsApp{' '}
                  <a
                    href={buildWaUrl(`Hello ${settings.name}, I need help completing my checkout.`)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-mono font-medium text-[#0B63CE] hover:underline"
                  >
                    {settings.whatsappDisplay}
                  </a>
                </p>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
