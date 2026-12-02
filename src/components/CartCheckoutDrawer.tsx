"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Banknote,
  CheckCircle2,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Smartphone,
  Trash2,
  X,
} from "lucide-react";
import {
  CartItem,
  DeliveryAddress,
  Order,
  PaymentMethod,
} from "@/types/shop";

interface CartCheckoutDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  onUpdateQty: (productId: string, size: string, delta: number) => void;
  onRemoveItem: (productId: string, size: string) => void;
  onOrderPlaced: (order: Order) => void;
  initialStep?: "cart" | "checkout";
}

export default function CartCheckoutDrawer({
  open,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onOrderPlaced,
  initialStep = "cart",
}: CartCheckoutDrawerProps) {
  const [step, setStep] = useState<"cart" | "checkout">(initialStep);
  const [address, setAddress] = useState<DeliveryAddress>({
    fullName: "",
    phone: "",
    pincode: "",
    city: "",
    state: "",
    addressLine: "",
  });
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("COD");
  const [showOnlineGateway, setShowOnlineGateway] = useState(false);
  const [upiId, setUpiId] = useState("customer@upi");
  const [onlineMode, setOnlineMode] = useState<"UPI" | "CARD">("UPI");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setStep(initialStep);
      setError(null);
    }
  }, [open, initialStep]);

  if (!open) return null;

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );
  const totalMrp = cart.reduce(
    (sum, item) => sum + item.mrp * item.quantity,
    0
  );
  const totalSavings = Math.max(0, totalMrp - totalAmount);

  const validateAddress = (): boolean => {
    if (
      !address.fullName.trim() ||
      !/^\d{10}$/.test(address.phone.trim()) ||
      !/^\d{6}$/.test(address.pincode.trim()) ||
      !address.city.trim() ||
      !address.state.trim() ||
      !address.addressLine.trim()
    ) {
      setError(
        "Please fill valid Name, 10-digit Phone, 6-digit Pincode, City, State, and House/Street Address."
      );
      return false;
    }
    setError(null);
    return true;
  };

  const submitOrder = async (paymentId?: string) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          address,
          paymentMethod,
          paymentId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order placement failed.");
        setSubmitting(false);
        return;
      }
      setShowOnlineGateway(false);
      setStep("cart");
      onOrderPlaced(data.order);
    } catch {
      setError("Network error while placing order.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCheckoutSubmit = () => {
    if (!validateAddress()) return;
    if (paymentMethod === "COD") {
      submitOrder();
    } else {
      setShowOnlineGateway(true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/50">
      <div className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b px-5 py-4">
          <div className="flex items-center gap-2">
            {step === "checkout" && (
              <button
                onClick={() => {
                  setError(null);
                  setStep("cart");
                }}
                className="rounded-full p-1 hover:bg-gray-100"
                aria-label="Back to cart"
              >
                <ArrowLeft className="h-5 w-5 text-gray-700" />
              </button>
            )}
            <ShoppingBag className="h-5 w-5 text-brand-600" />
            <h2 className="text-lg font-bold text-gray-900">
              {step === "cart"
                ? `My Cart (${cart.reduce((a, b) => a + b.quantity, 0)})`
                : "Checkout & Payment"}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-gray-500 hover:bg-gray-100"
            aria-label="Close drawer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <ShoppingBag className="h-16 w-16 text-gray-300" />
              <p className="mt-3 text-base font-bold text-gray-800">
                Your cart is empty
              </p>
              <p className="mt-1 text-xs text-gray-500">
                Select a dress and size to add it to your bag!
              </p>
            </div>
          ) : step === "cart" ? (
            <div className="space-y-4">
              {cart.map((item) => (
                <div
                  key={`${item.productId}-${item.size}`}
                  className="flex gap-3 rounded-xl border border-gray-200 p-3"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-20 w-16 rounded-lg bg-gray-50 object-contain"
                  />
                  <div className="flex flex-1 flex-col justify-between">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h4 className="line-clamp-2 text-xs font-bold text-gray-900">
                          {item.title}
                        </h4>
                        <span className="mt-1 inline-block rounded bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">
                          Size: {item.size}
                        </span>
                      </div>
                      <button
                        onClick={() => onRemoveItem(item.productId, item.size)}
                        className="text-gray-400 hover:text-red-500"
                        aria-label="Remove item"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>

                    <div className="mt-2 flex items-center justify-between">
                      <div className="flex items-baseline gap-1.5">
                        <span className="text-sm font-bold text-gray-900">
                          ₹{item.price * item.quantity}
                        </span>
                        <span className="text-xs text-gray-400 line-through">
                          ₹{item.mrp * item.quantity}
                        </span>
                      </div>

                      <div className="flex items-center rounded-lg border border-gray-300">
                        <button
                          onClick={() =>
                            onUpdateQty(item.productId, item.size, -1)
                          }
                          className="p-1.5 text-gray-600 hover:bg-gray-100"
                          aria-label="Decrease quantity"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="px-2.5 text-xs font-bold">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() =>
                            onUpdateQty(item.productId, item.size, 1)
                          }
                          className="p-1.5 text-gray-600 hover:bg-gray-100"
                          aria-label="Increase quantity"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              {/* Price Details */}
              <div className="rounded-xl bg-gray-50 p-4 text-sm space-y-2">
                <h4 className="font-bold text-gray-900">Price Details</h4>
                <div className="flex justify-between text-gray-600">
                  <span>Total Product Price</span>
                  <span>₹{totalMrp}</span>
                </div>
                <div className="flex justify-between text-emerald-600">
                  <span>Total Discounts</span>
                  <span>- ₹{totalSavings}</span>
                </div>
                <div className="flex justify-between text-gray-600">
                  <span>Delivery Charges</span>
                  <span className="font-semibold text-emerald-600">FREE</span>
                </div>
                <div className="flex justify-between border-t pt-2 text-base font-extrabold text-gray-900">
                  <span>Order Total</span>
                  <span>₹{totalAmount}</span>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {/* Delivery Address */}
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  1. Delivery Address
                </h3>
                <div className="mt-2.5 space-y-2.5">
                  <input
                    type="text"
                    placeholder="Full Name *"
                    value={address.fullName}
                    onChange={(e) =>
                      setAddress({ ...address, fullName: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                  />
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="tel"
                      maxLength={10}
                      placeholder="10-digit Mobile *"
                      value={address.phone}
                      onChange={(e) =>
                        setAddress({ ...address, phone: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                    <input
                      type="text"
                      maxLength={6}
                      placeholder="Pincode (6 digits) *"
                      value={address.pincode}
                      onChange={(e) =>
                        setAddress({ ...address, pincode: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      placeholder="City / Town *"
                      value={address.city}
                      onChange={(e) =>
                        setAddress({ ...address, city: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                    <input
                      type="text"
                      placeholder="State *"
                      value={address.state}
                      onChange={(e) =>
                        setAddress({ ...address, state: e.target.value })
                      }
                      className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="House No, Street, Colony, Landmark *"
                    value={address.addressLine}
                    onChange={(e) =>
                      setAddress({ ...address, addressLine: e.target.value })
                    }
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <h3 className="text-sm font-bold text-gray-900">
                  2. Select Payment Method
                </h3>
                <div className="mt-2.5 space-y-2.5">
                  <label
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                      paymentMethod === "COD"
                        ? "border-brand-600 bg-brand-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Banknote className="h-5 w-5 text-emerald-600" />
                      <div>
                        <p className="text-sm font-bold text-gray-900">
                          Cash on Delivery (COD)
                        </p>
                        <p className="text-xs text-gray-500">
                          Pay cash or UPI when order arrives
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "COD"}
                      onChange={() => setPaymentMethod("COD")}
                      className="h-4 w-4 accent-brand-600"
                    />
                  </label>

                  <label
                    className={`flex cursor-pointer items-center justify-between rounded-xl border p-3.5 transition ${
                      paymentMethod === "ONLINE"
                        ? "border-brand-600 bg-brand-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <CreditCard className="h-5 w-5 text-brand-600" />
                      <div>
                        <p className="text-sm font-bold text-gray-900">
                          Pay Online (UPI / Cards / Netbanking)
                        </p>
                        <p className="text-xs text-gray-500">
                          PhonePe, GPay, Paytm, Debit/Credit Cards
                        </p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={paymentMethod === "ONLINE"}
                      onChange={() => setPaymentMethod("ONLINE")}
                      className="h-4 w-4 accent-brand-600"
                    />
                  </label>
                </div>
              </div>

              {error && (
                <div className="rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700">
                  {error}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer CTA */}
        {cart.length > 0 && (
          <div className="border-t bg-white p-4">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Payable</p>
                <p className="text-lg font-extrabold text-gray-900">
                  ₹{totalAmount}
                </p>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                You save ₹{totalSavings}
              </span>
            </div>

            {step === "cart" ? (
              <button
                onClick={() => setStep("checkout")}
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md hover:bg-brand-700"
              >
                Continue to Checkout
              </button>
            ) : (
              <button
                disabled={submitting}
                onClick={handleCheckoutSubmit}
                className="w-full rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md hover:bg-brand-700 disabled:bg-gray-300"
              >
                {submitting
                  ? "Processing..."
                  : paymentMethod === "COD"
                  ? "Place Cash on Delivery Order"
                  : `Pay ₹${totalAmount} Online`}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Simulated Online Payment Gateway Modal */}
      {showOnlineGateway && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2">
                <Lock className="h-4 w-4 text-emerald-600" />
                <span className="text-sm font-bold text-gray-900">
                  Secure Online Payment (Demo Gateway)
                </span>
              </div>
              <button
                onClick={() => setShowOnlineGateway(false)}
                className="rounded-full p-1 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-xl bg-brand-50 p-3 text-center">
              <p className="text-xs text-brand-700">Amount to Pay</p>
              <p className="text-2xl font-extrabold text-brand-700">
                ₹{totalAmount}
              </p>
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setOnlineMode("UPI")}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-bold ${
                  onlineMode === "UPI"
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-gray-200 text-gray-600"
                }`}
              >
                <Smartphone className="h-4 w-4" /> UPI (GPay/PhonePe)
              </button>
              <button
                type="button"
                onClick={() => setOnlineMode("CARD")}
                className={`flex items-center justify-center gap-1.5 rounded-lg border py-2 text-xs font-bold ${
                  onlineMode === "CARD"
                    ? "border-brand-600 bg-brand-50 text-brand-700"
                    : "border-gray-200 text-gray-600"
                }`}
              >
                <CreditCard className="h-4 w-4" /> Debit / Credit Card
              </button>
            </div>

            {onlineMode === "UPI" ? (
              <div className="mt-4">
                <label className="text-xs font-semibold text-gray-700">
                  Enter UPI ID
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
                />
              </div>
            ) : (
              <div className="mt-4 space-y-2">
                <input
                  type="text"
                  defaultValue="4532 •••• •••• 8891"
                  className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    defaultValue="12/29"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                  <input
                    type="password"
                    defaultValue="123"
                    className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                  />
                </div>
              </div>
            )}

            <button
              type="button"
              disabled={submitting}
              onClick={() =>
                submitOrder(`PAY-${Math.floor(10000000 + Math.random() * 90000000)}`)
              }
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 py-3 text-sm font-bold text-white hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-4 w-4" />
              {submitting ? "Verifying Payment..." : `Confirm & Pay ₹${totalAmount}`}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
