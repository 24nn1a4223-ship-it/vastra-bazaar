"use client";

import { useState } from "react";
import {
  AlertCircle,
  Banknote,
  CheckCircle2,
  CreditCard,
  Package,
  RefreshCw,
  Truck,
  X,
  XCircle,
} from "lucide-react";
import { Order, OrderStatus } from "@/types/shop";

interface OrdersViewProps {
  orders: Order[];
  onOrderCancelled: (updated: Order) => void;
}

const STEPS: { key: OrderStatus; label: string }[] = [
  { key: "PLACED", label: "Placed" },
  { key: "PACKED", label: "Packed" },
  { key: "SHIPPED", label: "Shipped" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { key: "DELIVERED", label: "Delivered" },
];

const CANCEL_REASONS = [
  "Ordered wrong dress size",
  "Changed my mind / Not needed anymore",
  "Found a better price",
  "Want to change payment method or address",
  "Delivery taking too long",
];

export default function OrdersView({
  orders,
  onOrderCancelled,
}: OrdersViewProps) {
  const [cancelOrderTarget, setCancelOrderTarget] = useState<Order | null>(null);
  const [selectedReason, setSelectedReason] = useState(CANCEL_REASONS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleConfirmCancel = async () => {
    if (!cancelOrderTarget) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${cancelOrderTarget.id}/cancel`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ reason: selectedReason }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Could not cancel order.");
      } else {
        onOrderCancelled(data.order);
        setCancelOrderTarget(null);
      }
    } catch {
      setError("Network error while cancelling order.");
    } finally {
      setLoading(false);
    }
  };

  if (orders.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-2xl border border-gray-200 bg-white p-10 text-center">
        <Package className="mx-auto h-14 w-14 text-gray-300" />
        <h3 className="mt-3 text-lg font-bold text-gray-900">
          No Orders Placed Yet
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Once you order a dress with Cash on Delivery or Online Payment, you
          can track or cancel it here.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-extrabold text-gray-900">
          My Orders ({orders.length})
        </h2>
        <span className="text-xs text-gray-500">
          Orders can be cancelled before shipping
        </span>
      </div>

      {orders.map((order) => {
        const isCancelled = order.orderStatus === "CANCELLED";
        const canCancel =
          order.orderStatus === "PLACED" || order.orderStatus === "PACKED";
        const activeStepIdx = STEPS.findIndex(
          (s) => s.key === order.orderStatus
        );

        return (
          <div
            key={order.id}
            className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm"
          >
            {/* Order Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b bg-gray-50 px-5 py-3.5 text-xs">
              <div className="flex flex-wrap items-center gap-4">
                <div>
                  <span className="text-gray-500">Order ID:</span>{" "}
                  <strong className="text-gray-900">{order.id}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Placed:</span>{" "}
                  <strong className="text-gray-800">
                    {new Date(order.createdAt).toLocaleString()}
                  </strong>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {order.paymentMethod === "COD" ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 font-semibold text-amber-800">
                    <Banknote className="h-3.5 w-3.5" />
                    COD ({order.paymentStatus})
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 font-semibold text-emerald-800">
                    <CreditCard className="h-3.5 w-3.5" />
                    ONLINE ({order.paymentStatus.replaceAll("_", " ")})
                  </span>
                )}

                <span
                  className={`rounded-full px-3 py-1 font-bold ${
                    isCancelled
                      ? "bg-red-100 text-red-700"
                      : order.orderStatus === "DELIVERED"
                      ? "bg-emerald-600 text-white"
                      : "bg-brand-100 text-brand-700"
                  }`}
                >
                  {order.orderStatus.replaceAll("_", " ")}
                </span>
              </div>
            </div>

            {/* Order Items */}
            <div className="divide-y divide-gray-100 px-5">
              {order.items.map((item, idx) => (
                <div
                  key={`${item.productId}-${item.size}-${idx}`}
                  className="flex items-center gap-4 py-4"
                >
                  <img
                    src={item.image}
                    alt={item.title}
                    className="h-16 w-14 rounded-lg bg-gray-50 object-contain"
                  />
                  <div className="flex-1">
                    <h4 className="text-sm font-bold text-gray-900">
                      {item.title}
                    </h4>
                    <p className="mt-0.5 text-xs text-gray-500">
                      Size: <strong>{item.size}</strong> • Qty:{" "}
                      <strong>{item.quantity}</strong>
                    </p>
                  </div>
                  <div className="text-right text-sm font-bold text-gray-900">
                    ₹{item.price * item.quantity}
                  </div>
                </div>
              ))}
            </div>

            {/* Tracking Stepper or Cancelled Banner */}
            <div className="border-t bg-gray-50/50 px-5 py-4">
              {isCancelled ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-red-50 p-3.5 text-xs text-red-800">
                  <div className="flex items-start gap-2">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
                    <div>
                      <p className="font-bold">Order Cancelled</p>
                      <p className="mt-0.5">Reason: {order.cancelReason}</p>
                      {order.paymentStatus === "REFUND_INITIATED" && (
                        <p className="mt-1 inline-flex items-center gap-1 font-semibold text-emerald-700">
                          <RefreshCw className="h-3 w-3" />
                          Online payment refund of ₹{order.totalAmount}{" "}
                          initiated (5–7 days).
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 overflow-x-auto pb-1">
                    {STEPS.map((step, index) => {
                      const completed = index <= activeStepIdx;
                      return (
                        <div
                          key={step.key}
                          className="flex min-w-[80px] flex-1 flex-col items-center text-center"
                        >
                          <div
                            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                              completed
                                ? "bg-emerald-600 text-white"
                                : "bg-gray-200 text-gray-500"
                            }`}
                          >
                            {completed ? (
                              <CheckCircle2 className="h-4 w-4" />
                            ) : (
                              index + 1
                            )}
                          </div>
                          <span
                            className={`mt-1 text-[11px] font-semibold ${
                              completed ? "text-emerald-700" : "text-gray-400"
                            }`}
                          >
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3 text-xs">
                    <div className="text-gray-600">
                      <span className="font-semibold text-gray-800">
                        Delivering to:
                      </span>{" "}
                      {order.address.fullName}, {order.address.addressLine},{" "}
                      {order.address.city} - {order.address.pincode} (Ph:{" "}
                      {order.address.phone})
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-sm font-extrabold text-gray-900">
                        Total: ₹{order.totalAmount}
                      </span>
                      {canCancel ? (
                        <button
                          onClick={() => {
                            setError(null);
                            setCancelOrderTarget(order);
                          }}
                          className="rounded-lg border border-red-500 px-3.5 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                        >
                          Cancel Order
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-gray-500">
                          <Truck className="h-3.5 w-3.5" />
                          Already shipped — cannot cancel
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        );
      })}

      {/* Cancel Confirmation Modal */}
      {cancelOrderTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b pb-3">
              <div className="flex items-center gap-2 text-red-600">
                <AlertCircle className="h-5 w-5" />
                <h3 className="text-base font-bold text-gray-900">
                  Cancel Order {cancelOrderTarget.id}?
                </h3>
              </div>
              <button
                onClick={() => setCancelOrderTarget(null)}
                className="rounded-full p-1 hover:bg-gray-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-3 text-xs text-gray-600">
              Select a reason for cancellation. Dress stock will be restored
              immediately
              {cancelOrderTarget.paymentMethod === "ONLINE"
                ? ` and your online payment of ₹${cancelOrderTarget.totalAmount} will be refunded.`
                : "."}
            </p>

            <div className="mt-3 space-y-2">
              {CANCEL_REASONS.map((reason) => (
                <label
                  key={reason}
                  className={`flex cursor-pointer items-center gap-2.5 rounded-lg border p-2.5 text-xs font-medium ${
                    selectedReason === reason
                      ? "border-brand-600 bg-brand-50 text-brand-700"
                      : "border-gray-200 text-gray-700"
                  }`}
                >
                  <input
                    type="radio"
                    name="cancelReason"
                    checked={selectedReason === reason}
                    onChange={() => setSelectedReason(reason)}
                    className="accent-brand-600"
                  />
                  {reason}
                </label>
              ))}
            </div>

            {error && (
              <p className="mt-3 text-xs font-semibold text-red-600">{error}</p>
            )}

            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setCancelOrderTarget(null)}
                className="flex-1 rounded-xl border border-gray-300 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
              >
                Keep Order
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleConfirmCancel}
                className="flex-1 rounded-xl bg-red-600 py-2.5 text-xs font-bold text-white hover:bg-red-700 disabled:bg-gray-300"
              >
                {loading ? "Cancelling..." : "Confirm Cancel"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
