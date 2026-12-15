import { useState } from 'react';
import { Minus, Plus, X, Check } from 'lucide-react';
import { calculateCartTotals } from '../utils/scrollChoreography';

interface CartDrawerProps {
  open: boolean;
  quantity: number;
  finish: 'Matte Charcoal' | 'Studio Graphite';
  onChangeQuantity: (next: number) => void;
  onChangeFinish: (finish: 'Matte Charcoal' | 'Studio Graphite') => void;
  onClose: () => void;
}

export function CartDrawer({
  open,
  quantity,
  finish,
  onChangeQuantity,
  onChangeFinish,
  onClose,
}: CartDrawerProps) {
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState('');
  const [orderPlaced, setOrderPlaced] = useState(false);

  if (!open) return null;

  const totals = calculateCartTotals(quantity);

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (totals.quantity === 0) return;
    const trimmed = email.trim();
    if (!trimmed || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      setEmailError('Please enter a valid email address for order confirmation.');
      return;
    }
    setEmailError('');
    setOrderPlaced(true);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart"
    >
      <div className="relative w-full max-w-md h-full bg-[#F5F5F7] text-[#141416] shadow-2xl flex flex-col justify-between p-6 md:p-8 overflow-y-auto">
        <div>
          <div className="flex items-center justify-between pb-5 border-b border-black/10">
            <h2 className="font-display text-xl font-semibold tracking-tight">Your Cart</h2>
            <button
              type="button"
              onClick={() => {
                setOrderPlaced(false);
                onClose();
              }}
              aria-label="Close Cart"
              className="p-2 text-[#52525B] hover:text-[#141416] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {orderPlaced ? (
            <div className="py-12 space-y-4">
              <div className="inline-flex items-center justify-center w-11 h-11 bg-[#EE5550] text-white">
                <Check className="w-5 h-5" />
              </div>
              <h3 className="font-display text-2xl font-semibold tracking-tight">
                Reservation Confirmed
              </h3>
              <p className="text-sm text-[#52525B] leading-relaxed">
                Your order for {totals.quantity} × LOOP Portable Recorder ({finish}) totaling{' '}
                <span className="font-semibold text-[#141416] tabular-nums">
                  ${totals.total}
                </span>{' '}
                has been queued for {email}.
              </p>
              <button
                type="button"
                onClick={() => {
                  setOrderPlaced(false);
                  onClose();
                }}
                className="mt-4 w-full py-3 bg-[#141416] text-white text-sm font-medium hover:bg-[#27272A] transition-colors cursor-pointer"
              >
                Continue Exploring LOOP
              </button>
            </div>
          ) : totals.quantity === 0 ? (
            <div className="py-16 text-center space-y-4">
              <p className="text-sm text-[#52525B]">Your cart is currently empty.</p>
              <button
                type="button"
                onClick={() => onChangeQuantity(1)}
                className="px-5 py-2.5 bg-[#EE5550] text-white text-sm font-medium hover:bg-[#DC433E] transition-colors cursor-pointer"
              >
                Add LOOP ($299)
              </button>
            </div>
          ) : (
            <div className="py-6 space-y-6">
              {/* Item Card */}
              <div className="bg-white p-5 border border-black/8 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[#6E6E73]">
                      Portable Audio Recorder
                    </p>
                    <h3 className="font-display text-lg font-semibold mt-0.5">LOOP</h3>
                    <p className="text-xs text-[#6E6E73] mt-1">
                      60h Battery · 258g · 10–5000Hz · 300+ Presets
                    </p>
                  </div>
                  <span className="font-display text-base font-semibold tabular-nums">
                    $299
                  </span>
                </div>

                {/* Finish Selector */}
                <div className="space-y-1.5">
                  <span className="block text-[11px] uppercase tracking-wider text-[#6E6E73]">
                    Chassis Finish
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(['Matte Charcoal', 'Studio Graphite'] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => onChangeFinish(option)}
                        className={`px-3 py-2 text-xs font-medium border transition-colors cursor-pointer ${
                          finish === option
                            ? 'border-[#141416] bg-[#141416] text-white'
                            : 'border-black/12 bg-white text-[#141416] hover:border-black/30'
                        }`}
                      >
                        {option}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Quantity Row */}
                <div className="flex items-center justify-between pt-2 border-t border-black/8">
                  <span className="text-xs font-medium text-[#52525B]">Quantity</span>
                  <div className="flex items-center border border-black/15 bg-white">
                    <button
                      type="button"
                      onClick={() => onChangeQuantity(quantity - 1)}
                      aria-label="Decrease quantity"
                      className="p-2 hover:bg-black/5 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-4 text-sm font-medium tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onChangeQuantity(quantity + 1)}
                      aria-label="Increase quantity"
                      className="p-2 hover:bg-black/5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* Checkout Form */}
              <form onSubmit={handleCheckout} className="space-y-4">
                <div>
                  <label
                    htmlFor="cart-email"
                    className="block text-xs font-medium text-[#141416] mb-1.5"
                  >
                    Email for dispatch updates
                  </label>
                  <input
                    id="cart-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError('');
                    }}
                    placeholder="you@studio.com"
                    className="w-full px-3.5 py-2.5 bg-white border border-black/15 text-sm focus:outline-none focus:border-[#141416]"
                  />
                  {emailError && (
                    <p className="mt-1.5 text-xs text-[#DC433E]">{emailError}</p>
                  )}
                </div>

                <div className="space-y-2 pt-3 border-t border-black/10 text-sm">
                  <div className="flex justify-between text-[#52525B]">
                    <span>Subtotal</span>
                    <span className="tabular-nums">${totals.subtotal}</span>
                  </div>
                  <div className="flex justify-between text-[#52525B]">
                    <span>Worldwide Courier</span>
                    <span>Free</span>
                  </div>
                  <div className="flex justify-between font-semibold text-base pt-2 border-t border-black/10">
                    <span>Total</span>
                    <span className="tabular-nums">${totals.total}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3.5 bg-[#EE5550] hover:bg-[#DC433E] text-white text-sm font-medium transition-colors cursor-pointer"
                >
                  Checkout — ${totals.total}
                </button>
              </form>
            </div>
          )}
        </div>

        <p className="pt-4 text-[11px] text-[#6E6E73] border-t border-black/8">
          30-day studio trial · 2-year hardware warranty included.
        </p>
      </div>
    </div>
  );
}
