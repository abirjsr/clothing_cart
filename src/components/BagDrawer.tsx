import React, { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { CartItem, RunwayLook } from '../types/runway';
import { PiecePreview } from './PiecePreview';

interface BagDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  looks: RunwayLook[];
  onUpdateQuantity: (key: string, delta: number) => void;
  onRemoveItem: (key: string) => void;
  onClearBag: () => void;
}

export const BagDrawer: React.FC<BagDrawerProps> = ({
  isOpen,
  onClose,
  items,
  looks,
  onUpdateQuantity,
  onRemoveItem,
  onClearBag,
}) => {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [orderNumber, setOrderNumber] = useState('KN-4082');
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [postalCode, setPostalCode] = useState('');

  const pricing = useMemo(() => {
    const subtotal = items.reduce(
      (sum, item) => sum + item.piece.price * item.quantity,
      0
    );

    // Compute 10% bundle discount for each complete 3-piece look present in bag
    let bundleDiscount = 0;
    const bundledLookTitles: string[] = [];

    looks.forEach((look) => {
      const counts = look.pieces.map((piece) => {
        const matchingQty = items
          .filter((i) => i.piece.id === piece.id)
          .reduce((acc, i) => acc + i.quantity, 0);
        return matchingQty;
      });
      const completeBundles = Math.min(...counts);
      if (completeBundles > 0) {
        const lookRaw = look.pieces.reduce((s, p) => s + p.price, 0);
        bundleDiscount += lookRaw * 0.1 * completeBundles;
        bundledLookTitles.push(look.title);
      }
    });

    const total = Math.max(0, subtotal - bundleDiscount);
    return { subtotal, bundleDiscount, total, bundledLookTitles };
  }, [items, looks]);

  if (!isOpen) return null;

  const handleConfirmOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const randomCode = `KN-${Math.floor(4000 + Math.random() * 5999)}`;
    setOrderNumber(randomCode);
    setStep('confirmed');
    onClearBag();
  };

  const handleClose = () => {
    if (step === 'confirmed') {
      setStep('bag');
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      {/* Backdrop */}
      <div
        onClick={handleClose}
        className="fixed inset-0 bg-black/30 backdrop-blur-[2px] transition-opacity"
      />

      {/* Drawer */}
      <div className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-zinc-200">
        {/* Header */}
        <div className="px-6 py-5 border-b border-zinc-200/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-4 h-4 text-zinc-950" aria-hidden="true" />
            <h2 className="font-display text-lg font-semibold text-zinc-950">
              {step === 'bag' && 'Your Bag'}
              {step === 'checkout' && 'Shipping Details'}
              {step === 'confirmed' && 'Order Confirmed'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close bag"
            className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-500 hover:bg-zinc-100 hover:text-zinc-950 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Content */}
        {step === 'confirmed' ? (
          <div className="flex-1 px-6 py-12 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-950 text-white flex items-center justify-center mb-4">
              <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
            </div>
            <p className="text-xs font-medium tracking-wider uppercase text-zinc-500 tabular-nums">
              Order #{orderNumber} Confirmed
            </p>
            <h3 className="font-display text-2xl font-semibold text-zinc-950 mt-2">
              Preparing Shipment
            </h3>
            <p className="text-sm text-zinc-500 mt-2 max-w-xs leading-relaxed">
              Thank you{customerName ? `, ${customerName}` : ''}. Your runway selection is confirmed and dispatch details have been queued for {customerEmail || 'your inbox'}.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-8 px-6 py-3 rounded-full bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Return to Runway
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="flex-1 px-6 py-12 flex flex-col items-center justify-center text-center">
            <div className="w-12 h-12 rounded-full bg-zinc-100 text-zinc-400 flex items-center justify-center mb-4">
              <ShoppingBag className="w-5 h-5" aria-hidden="true" />
            </div>
            <p className="font-display text-base font-semibold text-zinc-950">
              Your bag is empty
            </p>
            <p className="text-sm text-zinc-500 mt-1.5 max-w-xs">
              Tap any numbered pin on the Runway or bundle all three pieces of a look to save 10%.
            </p>
            <button
              type="button"
              onClick={handleClose}
              className="mt-6 px-5 py-2.5 rounded-full bg-zinc-950 text-white text-xs font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              Explore the Runway
            </button>
          </div>
        ) : step === 'bag' ? (
          <>
            <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-zinc-200/70">
              {items.map((item) => (
                <div key={item.key} className="py-4 flex items-start gap-3.5">
                  <div className="w-18 h-18 rounded-xl bg-[#f2f2f0] overflow-hidden flex items-center justify-center shrink-0 p-1">
                    <PiecePreview piece={item.piece} className="w-full h-full" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                          {item.lookTitle}
                        </p>
                        <h3 className="text-sm font-semibold text-zinc-950 mt-0.5">
                          {item.piece.name}
                        </h3>
                        <p className="text-xs text-zinc-500 mt-0.5">
                          Size {item.size} · {item.piece.colorway}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.key)}
                        aria-label={`Remove ${item.piece.name}`}
                        className="text-zinc-400 hover:text-zinc-900 transition-colors p-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="inline-flex items-center border border-zinc-200 rounded-full">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, -1)}
                          aria-label="Decrease quantity"
                          className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:text-zinc-950 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" aria-hidden="true" />
                        </button>
                        <span className="w-6 text-center text-xs font-medium tabular-nums text-zinc-950">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(item.key, 1)}
                          aria-label="Increase quantity"
                          className="w-7 h-7 flex items-center justify-center text-zinc-600 hover:text-zinc-950 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                      <span className="text-sm font-medium text-zinc-950 tabular-nums">
                        ${(item.piece.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Summary & Checkout CTA */}
            <div className="px-6 py-5 border-t border-zinc-200/80 bg-zinc-50/70 space-y-3">
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-zinc-600">
                  <span>Subtotal</span>
                  <span className="tabular-nums">${pricing.subtotal.toFixed(2)}</span>
                </div>
                {pricing.bundleDiscount > 0 && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Complete Look Bundle (10%)</span>
                    <span className="tabular-nums">
                      -${pricing.bundleDiscount.toFixed(2)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-zinc-600">
                  <span>Shipping</span>
                  <span>Complimentary</span>
                </div>
                <div className="pt-2 border-t border-zinc-200/80 flex justify-between font-semibold text-zinc-950 text-base">
                  <span>Total</span>
                  <span className="tabular-nums">${pricing.total.toFixed(2)}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3.5 px-5 rounded-full bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </>
        ) : (
          <form onSubmit={handleConfirmOrder} className="flex-1 flex flex-col justify-between p-6 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Alex Mercer"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="alex@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Street Address
                </label>
                <input
                  type="text"
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="240 Mercer St, Apt 4B"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1.5">
                  Postal Code
                </label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="10012"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-zinc-200 text-sm text-zinc-950 focus:outline-none focus:border-zinc-950"
                />
              </div>

              <div className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/70 text-xs text-zinc-600 space-y-1">
                <div className="flex justify-between font-medium text-zinc-950">
                  <span>Order Total</span>
                  <span className="tabular-nums">${pricing.total.toFixed(2)}</span>
                </div>
                <p>Complimentary express courier with 30-day studio returns.</p>
              </div>
            </div>

            <div className="pt-6 space-y-2.5">
              <button
                type="submit"
                className="w-full py-3.5 px-5 rounded-full bg-zinc-950 text-white text-sm font-medium hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Place Order · ${pricing.total.toFixed(2)}
              </button>
              <button
                type="button"
                onClick={() => setStep('bag')}
                className="w-full py-2.5 px-5 rounded-full text-xs font-medium text-zinc-600 hover:text-zinc-950 transition-colors cursor-pointer"
              >
                Back to Bag
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
