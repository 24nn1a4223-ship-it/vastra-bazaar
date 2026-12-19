"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Banknote,
  CheckCircle2,
  Heart,
  Package,
  RotateCcw,
  Ruler,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Truck,
} from "lucide-react";
import {
  CartItem,
  Category,
  DressSize,
  Order,
  Product,
} from "@/types/shop";
import ProductModal from "@/components/ProductModal";
import CartCheckoutDrawer from "@/components/CartCheckoutDrawer";
import OrdersView from "@/components/OrdersView";
import AdminView from "@/components/AdminView";
import SizeChartModal from "@/components/SizeChartModal";

const CATEGORIES: ("All" | Category)[] = [
  "All",
  "Women Ethnic",
  "Kurtis & Sets",
  "Sarees",
  "Western Dresses",
  "Men's Wear",
  "Kids Wear",
];

const SIZE_FILTERS: ("All" | DressSize)[] = [
  "All",
  "S",
  "M",
  "L",
  "XL",
  "XXL",
  "Free Size",
];

export default function HomePage() {
  const [activeTab, setActiveTab] = useState<
    "shop" | "wishlist" | "orders" | "admin"
  >("shop");
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [selectedCategory, setSelectedCategory] = useState<"All" | Category>(
    "All"
  );
  const [selectedSizeFilter, setSelectedSizeFilter] = useState<
    "All" | DressSize
  >("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"popular" | "low-high" | "high-low">(
    "popular"
  );

  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerInitialStep, setDrawerInitialStep] = useState<
    "cart" | "checkout"
  >("cart");
  const [showGlobalSizeChart, setShowGlobalSizeChart] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const fetchAllData = async () => {
    try {
      const prodRes = await fetch("/api/products");
      const prodData = await prodRes.json();
      setProducts(prodData.products || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    try {
      const savedWishlist = window.localStorage.getItem("rrr-fashions-wishlist");
      if (!savedWishlist) return;

      const parsed: unknown = JSON.parse(savedWishlist);
      if (
        Array.isArray(parsed) &&
        parsed.every((id): id is string => typeof id === "string")
      ) {
        setWishlistIds([...new Set(parsed)]);
      }
    } catch (error) {
      console.error("Could not load the saved wishlist:", error);
    }
  }, []);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (selectedCategory !== "All") {
      list = list.filter((p) => p.category === selectedCategory);
    }
    if (selectedSizeFilter !== "All") {
      list = list.filter(
        (p) => (p.sizes[selectedSizeFilter] ?? 0) > 0
      );
    }
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.fabric.toLowerCase().includes(q) ||
          p.color.toLowerCase().includes(q)
      );
    }

    if (sortBy === "low-high") {
      list.sort((a, b) => a.price - b.price);
    } else if (sortBy === "high-low") {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, selectedCategory, selectedSizeFilter, searchQuery, sortBy]);

  const wishlistProducts = useMemo(
    () => products.filter((product) => wishlistIds.includes(product.id)),
    [products, wishlistIds]
  );
  const displayedProducts =
    activeTab === "wishlist" ? wishlistProducts : filteredProducts;

  const toggleWishlist = (productId: string) => {
    const nextWishlist = wishlistIds.includes(productId)
      ? wishlistIds.filter((id) => id !== productId)
      : [...wishlistIds, productId];
    setWishlistIds(nextWishlist);
    try {
      window.localStorage.setItem(
        "rrr-fashions-wishlist",
        JSON.stringify(nextWishlist)
      );
      showToast(
        nextWishlist.includes(productId)
          ? "Added to your wishlist."
          : "Removed from your wishlist."
      );
    } catch (error) {
      console.error("Could not save the wishlist:", error);
      showToast("Could not save your wishlist on this device.");
    }
  };

  const handleAddToCart = (
    product: Product,
    size: DressSize,
    openCheckout = false
  ) => {
    const available = product.sizes[size] ?? 0;
    if (available <= 0) {
      showToast(`Size ${size} is out of stock.`);
      return;
    }

    setCart((prev) => {
      const existing = prev.find(
        (item) => item.productId === product.id && item.size === size
      );
      if (existing) {
        if (existing.quantity >= available) {
          showToast(`Max available stock (${available}) reached for size ${size}.`);
          return prev;
        }
        return prev.map((item) =>
          item.productId === product.id && item.size === size
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          title: product.title,
          image: product.image,
          price: product.price,
          mrp: product.mrp,
          size,
          quantity: 1,
        },
      ];
    });

    if (openCheckout) {
      setDrawerInitialStep("checkout");
      setDrawerOpen(true);
    } else {
      showToast(`Added "${product.title}" (Size ${size}) to cart!`);
    }
  };

  const handleUpdateQty = (productId: string, size: string, delta: number) => {
    const product = products.find((p) => p.id === productId);
    const maxStock = product?.sizes[size as DressSize] ?? 99;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.size === size) {
            const nextQty = item.quantity + delta;
            if (nextQty > maxStock) {
              showToast(`Only ${maxStock} left in size ${size}.`);
              return item;
            }
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (productId: string, size: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.size === size)
      )
    );
  };

  const handleOrderPlaced = (order: Order) => {
    setCart([]);
    setDrawerOpen(false);
    setOrders((prev) => [order, ...prev]);
    fetchAllData();
    setActiveTab("orders");
    showToast(`Order ${order.id} placed successfully!`);
  };

  const handleOrderUpdated = (updated: Order) => {
    setOrders((prev) =>
      prev.some((order) => order.id === updated.id)
        ? prev.map((order) => (order.id === updated.id ? updated : order))
        : [updated, ...prev]
    );
    fetchAllData();
    showToast(
      `Order ${updated.id}: ${updated.orderStatus.replaceAll("_", " ")}.`
    );
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen bg-[#f8f8fb]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white shadow-sm">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          {/* Brand */}
          <button
            onClick={() => setActiveTab("shop")}
            className="flex items-center gap-2 text-left"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-600 text-white shadow">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-brand-600">
                RRR Fashions
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-wider text-gray-500">
                Fashion &amp; Dresses Only
              </p>
            </div>
          </button>

          {/* Search */}
          <div className="order-3 w-full md:order-2 md:max-w-md md:flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setActiveTab("shop");
                }}
                placeholder="Search Kurtis, Sarees, Dresses, Men's Wear..."
                className="w-full rounded-xl border border-gray-300 bg-gray-50 py-2 pl-9 pr-4 text-sm focus:border-brand-600 focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          {/* Nav Buttons */}
          <div className="order-2 flex flex-wrap items-center gap-2 md:order-3">
            <button
              onClick={() => setActiveTab("shop")}
              className={`rounded-lg px-3 py-2 text-xs font-bold transition ${
                activeTab === "shop"
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Shop
            </button>
            <button
              onClick={() => setActiveTab("wishlist")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                activeTab === "wishlist"
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Heart className="h-4 w-4" />
              Wishlist
              {wishlistProducts.length > 0 && (
                <span className="rounded-full bg-gray-200 px-1.5 py-0.5 text-[10px] text-gray-800">
                    {wishlistProducts.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("orders")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                activeTab === "orders"
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Package className="h-4 w-4" />
              My Orders
              {orders.length > 0 && (
                <span className="rounded-full bg-gray-200 px-1.5 py-0.5 text-[10px] text-gray-800">
                  {orders.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab("admin")}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-2 text-xs font-bold transition ${
                activeTab === "admin"
                  ? "bg-brand-50 text-brand-700"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Store className="h-4 w-4" />
              Admin
            </button>
            <button
              onClick={() => {
                setDrawerInitialStep("cart");
                setDrawerOpen(true);
              }}
              className="relative flex items-center gap-1.5 rounded-xl bg-brand-600 px-3.5 py-2 text-xs font-bold text-white shadow hover:bg-brand-700"
            >
              <ShoppingBag className="h-4 w-4" />
              Cart
              {cartCount > 0 && (
                <span className="ml-0.5 rounded-full bg-white px-1.5 py-0.5 text-[10px] font-extrabold text-brand-700">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-4 py-6">
        {(activeTab === "shop" || activeTab === "wishlist") && (
          <div className="space-y-6">
            {activeTab === "shop" ? (
              <>
            {/* Hero Banner */}
            <section className="overflow-hidden rounded-2xl bg-gradient-to-r from-[#9f2089] via-[#b8259f] to-[#ec4899] p-6 text-white shadow-lg sm:p-8">
              <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
                <div className="max-w-xl space-y-2.5">
                  <span className="inline-block rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur">
                    Apparel &amp; Dresses Store • Footwear Not Available
                  </span>
                  <h2 className="text-2xl font-extrabold sm:text-3xl">
                    Lowest Prices on Ethnic, Kurtis, Sarees &amp; Western Wear
                  </h2>
                  <p className="text-sm text-pink-100">
                    Choose your exact dress size with our Size Chart, pay via
                    Cash on Delivery or Online UPI/Card, and cancel anytime
                    before shipping.
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-2.5 text-center text-xs font-semibold">
                  <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
                    <Banknote className="mx-auto mb-1 h-5 w-5" />
                    Cash on Delivery
                  </div>
                  <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
                    <Truck className="mx-auto mb-1 h-5 w-5" />
                    Free Delivery
                  </div>
                  <div className="rounded-xl bg-white/15 p-3 backdrop-blur">
                    <RotateCcw className="mx-auto mb-1 h-5 w-5" />
                    Easy Cancel
                  </div>
                </div>
              </div>
            </section>

            {/* Filters Bar */}
            <section className="space-y-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm">
              {/* Categories */}
              <div className="flex flex-wrap items-center gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`rounded-full px-4 py-1.5 text-xs font-bold transition ${
                      selectedCategory === cat
                        ? "bg-brand-600 text-white shadow-sm"
                        : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {/* Dress Size Filter + Size Chart + Sort */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="mr-1 text-xs font-bold text-gray-600">
                    Dress Size:
                  </span>
                  {SIZE_FILTERS.map((sz) => (
                    <button
                      key={sz}
                      onClick={() => setSelectedSizeFilter(sz)}
                      className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                        selectedSizeFilter === sz
                          ? "border-brand-600 bg-brand-50 text-brand-700"
                          : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                  <button
                    onClick={() => setShowGlobalSizeChart(true)}
                    className="ml-2 inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
                  >
                    <Ruler className="h-3.5 w-3.5" />
                    View Size Chart
                  </button>
                </div>

                <div className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-gray-500">Sort by:</span>
                  <select
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(
                        e.target.value as "popular" | "low-high" | "high-low"
                      )
                    }
                    className="rounded-lg border border-gray-300 px-2.5 py-1.5 font-semibold text-gray-800"
                  >
                    <option value="popular">Popular</option>
                    <option value="low-high">Price: Low to High</option>
                    <option value="high-low">Price: High to Low</option>
                  </select>
                </div>
              </div>
            </section>
              </>
            ) : (
              <section className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <h2 className="text-xl font-extrabold text-gray-900">
                  My Wishlist
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Saved on this device: {wishlistProducts.length}{" "}
                  {wishlistProducts.length === 1 ? "dress" : "dresses"}.
                </p>
              </section>
            )}

            {/* Product Grid */}
            {loading ? (
              <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {[1, 2, 3, 4].map((n) => (
                  <div
                    key={n}
                    className="h-80 animate-pulse rounded-2xl bg-gray-200"
                  />
                ))}
              </div>
            ) : displayedProducts.length === 0 ? (
              <div className="rounded-2xl border bg-white p-12 text-center">
                <p className="text-base font-bold text-gray-800">
                  {activeTab === "wishlist"
                    ? "Your wishlist is empty"
                    : "No dresses matched your filter"}
                </p>
                <p className="mt-1 text-xs text-gray-500">
                  {activeTab === "wishlist"
                    ? "Tap the heart on a dress to save it here."
                    : "Note: Footwear is not available in this store. Try clearing your filters to view all clothing items."}
                </p>
                {activeTab === "wishlist" ? (
                  <button
                    onClick={() => setActiveTab("shop")}
                    className="mt-4 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white"
                  >
                    Browse Dresses
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setSelectedCategory("All");
                      setSelectedSizeFilter("All");
                      setSearchQuery("");
                    }}
                    className="mt-4 rounded-xl bg-brand-600 px-5 py-2 text-xs font-bold text-white"
                  >
                    Reset Filters
                  </button>
                )}
              </div>
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {displayedProducts.map((product) => {
                  const discount = Math.round(
                    ((product.mrp - product.price) / product.mrp) * 100
                  );
                  const availableSizes = (
                    Object.entries(product.sizes) as [DressSize, number][]
                  )
                    .filter(([, count]) => count > 0)
                    .map(([sz]) => sz);

                  return (
                    <div
                      key={product.id}
                      onClick={() => setActiveProduct(product)}
                      className="group cursor-pointer overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                      <div className="relative bg-gray-50 p-3">
                        <img
                          src={product.image}
                          alt={product.title}
                          className="h-56 w-full object-contain transition group-hover:scale-105"
                        />
                        <span className="absolute left-3 top-3 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-bold text-white">
                          {discount}% OFF
                        </span>
                        <button
                          type="button"
                          aria-label={
                            wishlistIds.includes(product.id)
                              ? `Remove ${product.title} from wishlist`
                              : `Add ${product.title} to wishlist`
                          }
                          aria-pressed={wishlistIds.includes(product.id)}
                          onClick={(event) => {
                            event.stopPropagation();
                            toggleWishlist(product.id);
                          }}
                          className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white text-brand-600 shadow hover:bg-brand-50"
                        >
                          <Heart
                            className="h-4 w-4"
                            fill={
                              wishlistIds.includes(product.id)
                                ? "currentColor"
                                : "none"
                            }
                          />
                        </button>
                      </div>

                      <div className="space-y-2 p-4">
                        <p className="text-[11px] font-semibold text-brand-600">
                          {product.category}
                        </p>
                        <h3 className="line-clamp-2 text-sm font-bold text-gray-900">
                          {product.title}
                        </h3>

                        <div className="flex items-baseline gap-2">
                          <span className="text-lg font-extrabold text-gray-900">
                            ₹{product.price}
                          </span>
                          <span className="text-xs text-gray-400 line-through">
                            ₹{product.mrp}
                          </span>
                        </div>

                        <div className="flex items-center justify-between text-xs">
                          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 font-bold text-white">
                            {product.rating}{" "}
                            <Star className="h-3 w-3 fill-white" />
                          </span>
                          <span className="text-[11px] font-medium text-gray-500">
                            Free Delivery • COD
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-1 pt-1">
                          {availableSizes.map((sz) => (
                            <span
                              key={sz}
                              className="rounded border border-gray-200 bg-gray-50 px-1.5 py-0.5 text-[10px] font-semibold text-gray-700"
                            >
                              {sz}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === "orders" && (
          <OrdersView
            orders={orders}
            onOrderUpdated={handleOrderUpdated}
          />
        )}

        {activeTab === "admin" && (
          <AdminView
            products={products}
            orders={orders}
            onProductAdded={(p) => {
              setProducts((prev) => [p, ...prev]);
              showToast(`Added "${p.title}" to store!`);
            }}
            onProductUpdated={(updated) => {
              setProducts((prev) =>
                prev.map((p) => (p.id === updated.id ? updated : p))
              );
              showToast(`Updated "${updated.title}"!`);
            }}
            onProductDeleted={(deletedId) => {
              setProducts((prev) => prev.filter((p) => p.id !== deletedId));
              setCart((prev) =>
                prev.filter((item) => item.productId !== deletedId)
              );
              showToast("Dress removed from store.");
            }}
            onOrderUpdated={(updated) => {
              setOrders((prev) =>
                prev.map((o) => (o.id === updated.id ? updated : o))
              );
              showToast(
                `Order ${updated.id} updated to ${updated.orderStatus}`
              );
            }}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="mt-12 border-t bg-white py-6 text-center text-xs text-gray-500">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-4 px-4">
          <span className="inline-flex items-center gap-1 font-semibold text-gray-700">
            <ShieldCheck className="h-4 w-4 text-brand-600" />
            RRR Fashions Apparel Store
          </span>
          <span>•</span>
          <span>Cash on Delivery &amp; Online Payments</span>
          <span>•</span>
          <span>Apparel Only (Footwear Not Available)</span>
        </div>
      </footer>

      {/* Modals & Drawers */}
      <ProductModal
        product={activeProduct}
        isWishlisted={
          activeProduct ? wishlistIds.includes(activeProduct.id) : false
        }
        onClose={() => setActiveProduct(null)}
        onToggleWishlist={() => {
          if (activeProduct) toggleWishlist(activeProduct.id);
        }}
        onAddToCart={handleAddToCart}
      />

      <CartCheckoutDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        cart={cart}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onOrderPlaced={handleOrderPlaced}
        initialStep={drawerInitialStep}
      />

      <SizeChartModal
        open={showGlobalSizeChart}
        onClose={() => setShowGlobalSizeChart(false)}
        category="All Dresses"
      />

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-xl bg-gray-900 px-4 py-3 text-xs font-bold text-white shadow-xl">
          <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
