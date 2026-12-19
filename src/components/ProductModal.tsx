"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Heart,
  MapPin,
  RotateCcw,
  Ruler,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  X,
  Zap,
} from "lucide-react";
import { DressSize, Product } from "@/types/shop";
import SizeChartModal from "./SizeChartModal";

interface ProductModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: () => void;
  onAddToCart: (product: Product, size: DressSize, openCheckout?: boolean) => void;
}

export default function ProductModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductModalProps) {
  const [selectedSize, setSelectedSize] = useState<DressSize | null>(null);
  const [showSizeChart, setShowSizeChart] = useState(false);
  const [pincode, setPincode] = useState("");
  const [pincodeMsg, setPincodeMsg] = useState<string | null>(null);

  useEffect(() => {
    if (product) {
      const entries = Object.entries(product.sizes) as [DressSize, number][];
      const firstAvailable = entries.find(([, stock]) => stock > 0)?.[0] ?? entries[0]?.[0] ?? null;
      setSelectedSize(firstAvailable);
      setPincodeMsg(null);
    }
  }, [product]);

  if (!product) return null;

  const sizeEntries = Object.entries(product.sizes) as [DressSize, number][];
  const discountPct = Math.round(
    ((product.mrp - product.price) / product.mrp) * 100
  );
  const selectedStock = selectedSize ? product.sizes[selectedSize] ?? 0 : 0;

  const checkPincode = () => {
    if (!/^\d{6}$/.test(pincode.trim())) {
      setPincodeMsg("Enter a valid 6-digit Indian pincode (e.g. 500001).");
      return;
    }
    setPincodeMsg(
      `Delivery available to ${pincode}! Expected in 3–5 days • Cash on Delivery Available.`
    );
  };

  return (
    <>
      <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/55 p-3 sm:p-6">
        <div className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
          <button
            type="button"
            aria-label={
              isWishlisted
                ? `Remove ${product.title} from wishlist`
                : `Add ${product.title} to wishlist`
            }
            aria-pressed={isWishlisted}
            onClick={onToggleWishlist}
            className="absolute right-14 top-3 z-10 rounded-full bg-white/90 p-2 text-brand-600 shadow hover:bg-gray-100"
          >
            <Heart
              className="h-5 w-5"
              fill={isWishlisted ? "currentColor" : "none"}
            />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 z-10 rounded-full bg-white/90 p-2 text-gray-600 shadow hover:bg-gray-100"
            aria-label="Close product modal"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="grid gap-6 p-5 sm:grid-cols-2 sm:p-7">
            {/* Image Section */}
            <div className="flex flex-col items-center justify-center rounded-2xl border border-gray-100 bg-gray-50 p-4">
              <img
                src={product.image}
                alt={product.title}
                className="h-80 w-full object-contain sm:h-96"
              />
              <div className="mt-4 grid w-full grid-cols-3 gap-2 text-center text-[11px] font-medium text-gray-600">
                <div className="flex flex-col items-center gap-1 rounded-lg bg-white p-2 shadow-sm">
                  <Truck className="h-4 w-4 text-brand-600" />
                  Free Delivery
                </div>
                <div className="flex flex-col items-center gap-1 rounded-lg bg-white p-2 shadow-sm">
                  <RotateCcw className="h-4 w-4 text-brand-600" />
                  {product.returnDays}-Day Return
                </div>
                <div className="flex flex-col items-center gap-1 rounded-lg bg-white p-2 shadow-sm">
                  <ShieldCheck className="h-4 w-4 text-brand-600" />
                  COD Available
                </div>
              </div>
            </div>

            {/* Details Section */}
            <div className="flex flex-col justify-between space-y-4">
              <div>
                <span className="inline-block rounded-full bg-brand-50 px-3 py-1 text-xs font-semibold text-brand-600">
                  {product.category}
                </span>
                <h2 className="mt-2 text-xl font-bold text-gray-900">
                  {product.title}
                </h2>

                <div className="mt-2 flex items-center gap-3">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-xs font-bold text-white">
                    {product.rating} <Star className="h-3 w-3 fill-white" />
                  </span>
                  <span className="text-xs text-gray-500">
                    {product.reviewsCount.toLocaleString()} Ratings
                  </span>
                </div>

                <div className="mt-3 flex items-baseline gap-3">
                  <span className="text-3xl font-extrabold text-gray-900">
                    ₹{product.price}
                  </span>
                  <span className="text-base text-gray-400 line-through">
                    ₹{product.mrp}
                  </span>
                  <span className="text-sm font-bold text-emerald-600">
                    {discountPct}% off
                  </span>
                </div>

                {/* Dress Size Selector */}
                <div className="mt-5 rounded-xl border border-gray-200 p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-gray-900">
                      Select Dress Size
                    </span>
                    <button
                      type="button"
                      onClick={() => setShowSizeChart(true)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:underline"
                    >
                      <Ruler className="h-3.5 w-3.5" />
                      Size Chart
                    </button>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {sizeEntries.map(([size, stock]) => {
                      const isOut = stock <= 0;
                      const isSelected = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          disabled={isOut}
                          onClick={() => setSelectedSize(size)}
                          className={`relative rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                            isOut
                              ? "cursor-not-allowed border-gray-200 bg-gray-100 text-gray-400 line-through"
                              : isSelected
                              ? "border-brand-600 bg-brand-50 text-brand-700 ring-2 ring-brand-600/20"
                              : "border-gray-300 bg-white text-gray-800 hover:border-brand-500"
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>

                  {selectedSize && (
                    <p className="mt-2.5 text-xs font-medium">
                      {selectedStock > 0 ? (
                        <span className="text-emerald-700">
                          In Stock for size <strong>{selectedSize}</strong>:{" "}
                          {selectedStock} piece(s) left
                        </span>
                      ) : (
                        <span className="text-red-600">
                          Size {selectedSize} is currently out of stock
                        </span>
                      )}
                    </p>
                  )}
                </div>

                {/* Product Specs */}
                <div className="mt-4 grid grid-cols-2 gap-2 rounded-xl bg-gray-50 p-3 text-xs">
                  <div>
                    <span className="text-gray-500">Fabric:</span>{" "}
                    <strong className="text-gray-800">{product.fabric}</strong>
                  </div>
                  <div>
                    <span className="text-gray-500">Color:</span>{" "}
                    <strong className="text-gray-800">{product.color}</strong>
                  </div>
                </div>

                <p className="mt-3 text-sm leading-relaxed text-gray-600">
                  {product.description}
                </p>

                {/* Pincode Delivery Checker */}
                <div className="mt-4">
                  <label className="text-xs font-semibold text-gray-700">
                    Check Delivery &amp; COD Availability
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <div className="relative flex-1">
                      <MapPin className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
                      <input
                        type="text"
                        maxLength={6}
                        value={pincode}
                        onChange={(e) => setPincode(e.target.value)}
                        placeholder="Enter 6-digit Pincode"
                        className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-brand-600 focus:outline-none"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={checkPincode}
                      className="rounded-lg border border-brand-600 px-4 py-2 text-xs font-bold text-brand-600 hover:bg-brand-50"
                    >
                      Check
                    </button>
                  </div>
                  {pincodeMsg && (
                    <p className="mt-1.5 flex items-center gap-1 text-xs font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      {pincodeMsg}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  disabled={!selectedSize || selectedStock <= 0}
                  onClick={() => {
                    if (selectedSize) {
                      onAddToCart(product, selectedSize, false);
                      onClose();
                    }
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-brand-600 py-3 text-sm font-bold text-brand-600 transition hover:bg-brand-50 disabled:cursor-not-allowed disabled:border-gray-300 disabled:text-gray-400"
                >
                  <ShoppingBag className="h-4 w-4" />
                  Add to Cart
                </button>
                <button
                  type="button"
                  disabled={!selectedSize || selectedStock <= 0}
                  onClick={() => {
                    if (selectedSize) {
                      onAddToCart(product, selectedSize, true);
                      onClose();
                    }
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-bold text-white shadow-md transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  <Zap className="h-4 w-4" />
                  Buy Now
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <SizeChartModal
        open={showSizeChart}
        onClose={() => setShowSizeChart(false)}
        category={product.category}
      />
    </>
  );
}
