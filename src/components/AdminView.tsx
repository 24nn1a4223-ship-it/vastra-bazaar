"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Edit3,
  ImagePlus,
  Lock,
  LogOut,
  PlusCircle,
  ShieldCheck,
  Trash2,
  Truck,
  Upload,
  X,
} from "lucide-react";
import { Category, DressSize, Order, OrderStatus, Product } from "@/types/shop";

interface AdminViewProps {
  products: Product[];
  orders: Order[];
  onProductAdded: (product: Product) => void;
  onProductUpdated: (product: Product) => void;
  onProductDeleted: (productId: string) => void;
  onOrderUpdated: (order: Order) => void;
}

const CATEGORIES: Category[] = [
  "Women Ethnic",
  "Kurtis & Sets",
  "Sarees",
  "Western Dresses",
  "Men's Wear",
  "Kids Wear",
];

const STATUS_FLOW: OrderStatus[] = [
  "PLACED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

const ARTWORK_OPTIONS = [
  { label: "Anarkali Kurti", value: "/products/anarkali-kurti.svg" },
  { label: "Cotton Kurti", value: "/products/cotton-kurti.svg" },
  { label: "Banarasi Saree", value: "/products/banarasi-saree.svg" },
  { label: "Western Midi", value: "/products/western-midi.svg" },
  { label: "Men's Shirt", value: "/products/mens-shirt.svg" },
  { label: "Men's Kurta", value: "/products/mens-kurta.svg" },
  { label: "Kids Frock", value: "/products/kids-frock.svg" },
  { label: "Lehenga Choli", value: "/products/lehenga-choli.svg" },
];

export default function AdminView({
  products,
  orders,
  onProductAdded,
  onProductUpdated,
  onProductDeleted,
  onOrderUpdated,
}: AdminViewProps) {
  // Admin Auth state
  const [authChecked, setAuthChecked] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [adminOrders, setAdminOrders] = useState<Order[]>(orders);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Add New Dress state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("Women Ethnic");
  const [fabric, setFabric] = useState("Pure Cotton");
  const [color, setColor] = useState("Pink");
  const [price, setPrice] = useState("499");
  const [mrp, setMrp] = useState("1199");
  const [image, setImage] = useState(ARTWORK_OPTIONS[0].value);
  const [uploadingAdd, setUploadingAdd] = useState(false);
  const [stockS, setStockS] = useState("5");
  const [stockM, setStockM] = useState("10");
  const [stockL, setStockL] = useState("10");
  const [stockXL, setStockXL] = useState("6");
  const [stockXXL, setStockXXL] = useState("4");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  // Edit Dress modal state
  const [editProduct, setEditProduct] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState<Category>("Women Ethnic");
  const [editFabric, setEditFabric] = useState("");
  const [editColor, setEditColor] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [editMrp, setEditMrp] = useState("");
  const [editImage, setEditImage] = useState("");
  const [editSizes, setEditSizes] = useState<Partial<Record<DressSize, number>>>(
    {}
  );
  const [uploadingEdit, setUploadingEdit] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Delete confirmation state
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    fetch("/api/admin/auth")
      .then((r) => r.json())
      .then((d) => {
        setAuthenticated(Boolean(d.authenticated));
      })
      .finally(() => setAuthChecked(true));
  }, []);

  useEffect(() => {
    if (!authenticated) return;

    let active = true;
    setOrdersLoading(true);
    setOrdersError(null);
    fetch("/api/orders")
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || "Failed to load orders.");
        }
        if (active) setAdminOrders(data.orders || []);
      })
      .catch((loadError: unknown) => {
        if (active) {
          setOrdersError(
            loadError instanceof Error ? loadError.message : "Failed to load orders."
          );
        }
      })
      .finally(() => {
        if (active) setOrdersLoading(false);
      });

    return () => {
      active = false;
    };
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setAuthError(null);
    try {
      const res = await fetch("/api/admin/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid password.");
      } else {
        setAuthenticated(true);
        setPassword("");
      }
    } catch {
      setAuthError("Network error while logging in.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth", { method: "DELETE" });
    setAuthenticated(false);
  };

  const uploadDressPhoto = async (
    file: File,
    onSuccess: (url: string) => void,
    setBusy: (b: boolean) => void,
    onErr: (m: string) => void
  ) => {
    setBusy(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        onErr(data.error || "Image upload failed.");
      } else {
        onSuccess(data.url);
      }
    } catch {
      onErr("Network error during upload.");
    } finally {
      setBusy(false);
    }
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          description,
          category,
          fabric,
          color,
          price: Number(price),
          mrp: Number(mrp),
          image,
          sizes:
            category === "Sarees"
              ? { "Free Size": Number(stockM) || 10 }
              : {
                  S: Number(stockS) || 0,
                  M: Number(stockM) || 0,
                  L: Number(stockL) || 0,
                  XL: Number(stockXL) || 0,
                  XXL: Number(stockXXL) || 0,
                },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        onProductAdded(data.product);
        setTitle("");
        setDescription("");
        setMsg("New dress added to the store!");
      } else {
        setMsg(data.error || "Failed to add product.");
      }
    } catch {
      setMsg("Network error.");
    } finally {
      setSaving(false);
    }
  };

  const openEditModal = (product: Product) => {
    setEditProduct(product);
    setEditTitle(product.title);
    setEditCategory(product.category);
    setEditFabric(product.fabric);
    setEditColor(product.color);
    setEditPrice(String(product.price));
    setEditMrp(String(product.mrp));
    setEditImage(product.image);
    setEditSizes({ ...product.sizes });
    setEditError(null);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editProduct) return;
    setSavingEdit(true);
    setEditError(null);
    try {
      const res = await fetch(`/api/products/${editProduct.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: editTitle,
          category: editCategory,
          fabric: editFabric,
          color: editColor,
          price: Number(editPrice),
          mrp: Number(editMrp),
          image: editImage,
          sizes: editSizes,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || "Failed to save changes.");
      } else {
        onProductUpdated(data.product);
        setEditProduct(null);
      }
    } catch {
      setEditError("Network error while saving.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/products/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        onProductDeleted(deleteTarget.id);
        setDeleteTarget(null);
      }
    } finally {
      setDeleting(false);
    }
  };

  const handleStatusChange = async (orderId: string, orderStatus: OrderStatus) => {
    const res = await fetch(`/api/orders/${orderId}/status`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderStatus }),
    });
    const data = await res.json();
    if (res.ok) {
      setAdminOrders((current) =>
        current.map((order) => (order.id === data.order.id ? data.order : order))
      );
      onOrderUpdated(data.order);
    }
  };

  if (!authChecked) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border bg-white p-8 text-center text-sm text-gray-500">
        Checking admin access...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-gray-200 bg-white p-7 shadow-sm">
        <div className="flex flex-col items-center text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-3 text-lg font-extrabold text-gray-900">
            Store Holder (Admin) Login
          </h2>
          <p className="mt-1 text-xs text-gray-500">
            Enter your Admin PIN / Password to add dresses, upload photos, edit
            stock, or manage orders.
          </p>
        </div>

        <form onSubmit={handleLogin} className="mt-5 space-y-3">
          <input
            type="password"
            required
            placeholder="Enter Admin Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm focus:border-brand-600 focus:outline-none"
          />
          {authError && (
            <p className="text-xs font-semibold text-red-600">{authError}</p>
          )}
          <button
            type="submit"
            disabled={loggingIn}
            className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:bg-gray-300"
          >
            {loggingIn ? "Unlocking..." : "Unlock Admin Panel"}
          </button>
        </form>

        <div className="mt-4 rounded-xl bg-gray-50 p-3 text-center text-[11px] text-gray-500">
          Default PIN: <strong className="text-gray-800">admin123</strong>{" "}
          (Change anytime via <code>ADMIN_PASSWORD</code> in{" "}
          <code>.env.local</code>)
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Admin Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-brand-200 bg-brand-50 px-5 py-3">
        <div className="flex items-center gap-2 text-xs font-bold text-brand-700">
          <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          Signed in as Store Holder (Admin)
        </div>
        <button
          onClick={handleLogout}
          className="inline-flex items-center gap-1.5 rounded-lg border border-brand-200 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
        >
          <LogOut className="h-3.5 w-3.5" />
          Logout
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Total Dresses</p>
          <p className="mt-1 text-2xl font-extrabold text-gray-900">
            {products.length}
          </p>
        </div>
        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Total Orders</p>
          <p className="mt-1 text-2xl font-extrabold text-gray-900">
            {adminOrders.length}
          </p>
        </div>
        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Active Orders</p>
          <p className="mt-1 text-2xl font-extrabold text-emerald-600">
            {adminOrders.filter((o) => o.orderStatus !== "CANCELLED").length}
          </p>
        </div>
        <div className="rounded-2xl border bg-white p-4 shadow-sm">
          <p className="text-xs text-gray-500">Cancelled Orders</p>
          <p className="mt-1 text-2xl font-extrabold text-red-600">
            {adminOrders.filter((o) => o.orderStatus === "CANCELLED").length}
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Add New Dress Form */}
        <form
          onSubmit={handleAddProduct}
          className="space-y-4 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b pb-3">
            <div className="flex items-center gap-2">
              <PlusCircle className="h-5 w-5 text-brand-600" />
              <h3 className="text-base font-bold text-gray-900">
                Add New Dress (Apparel Only)
              </h3>
            </div>
            <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-semibold text-gray-600">
              No Footwear
            </span>
          </div>

          <input
            required
            type="text"
            placeholder="Dress Title (e.g., Festive Silk Anarkali Kurti)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />

          <textarea
            rows={2}
            placeholder="Short description (fabric feel, occasion, wash care...)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
          />

          {/* Photo Upload + Preview */}
          <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50 p-3.5">
            <div className="flex flex-wrap items-center gap-3">
              <img
                src={image}
                alt="Dress preview"
                className="h-20 w-16 rounded-lg border bg-white object-contain"
              />
              <div className="flex-1 space-y-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-bold text-white hover:bg-brand-700">
                  <Upload className="h-3.5 w-3.5" />
                  {uploadingAdd
                    ? "Uploading Photo..."
                    : "Upload Real Photo (Phone/PC)"}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploadingAdd}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadDressPhoto(
                          f,
                          (url) => {
                            setImage(url);
                            setMsg("Dress photo uploaded!");
                          },
                          setUploadingAdd,
                          (m) => setMsg(m)
                        );
                      }
                    }}
                  />
                </label>

                <div className="flex items-center gap-2 text-[11px] text-gray-500">
                  <span>Or template:</span>
                  <select
                    value={
                      ARTWORK_OPTIONS.some((o) => o.value === image)
                        ? image
                        : ""
                    }
                    onChange={(e) => {
                      if (e.target.value) setImage(e.target.value);
                    }}
                    className="rounded border border-gray-300 bg-white px-2 py-1 text-[11px] text-gray-700"
                  >
                    <option value="">Custom Uploaded Photo</option>
                    {ARTWORK_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as Category)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-brand-600 focus:outline-none"
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Fabric"
              value={fabric}
              onChange={(e) => setFabric(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-gray-500">Selling Price (₹)</label>
              <input
                required
                type="number"
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs text-gray-500">MRP (₹)</label>
              <input
                required
                type="number"
                min={1}
                value={mrp}
                onChange={(e) => setMrp(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {category !== "Sarees" ? (
            <div>
              <label className="text-xs font-semibold text-gray-700">
                Size-Wise Stock Count
              </label>
              <div className="mt-1.5 grid grid-cols-5 gap-2">
                {[
                  ["S", stockS, setStockS],
                  ["M", stockM, setStockM],
                  ["L", stockL, setStockL],
                  ["XL", stockXL, setStockXL],
                  ["XXL", stockXXL, setStockXXL],
                ].map(([label, val, setter]) => (
                  <div key={String(label)}>
                    <span className="block text-center text-[11px] font-bold text-gray-600">
                      {String(label)}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={String(val)}
                      onChange={(e) =>
                        (setter as (v: string) => void)(e.target.value)
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-center text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div>
              <label className="text-xs font-semibold text-gray-700">
                Free Size Stock Count (Saree)
              </label>
              <input
                type="number"
                min={0}
                value={stockM}
                onChange={(e) => setStockM(e.target.value)}
                className="mt-1 w-32 rounded-lg border border-gray-300 px-3 py-1.5 text-sm"
              />
            </div>
          )}

          {msg && (
            <p className="text-xs font-semibold text-emerald-700">{msg}</p>
          )}

          <button
            type="submit"
            disabled={saving || uploadingAdd}
            className="w-full rounded-xl bg-brand-600 py-2.5 text-sm font-bold text-white hover:bg-brand-700 disabled:bg-gray-300"
          >
            {saving ? "Adding..." : "Add Dress to Store"}
          </button>
        </form>

        {/* Manage Orders Panel */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-2 border-b pb-3">
            <Truck className="h-5 w-5 text-brand-600" />
            <h3 className="text-base font-bold text-gray-900">
              Manage Orders &amp; Shipping Status
            </h3>
          </div>
          <p className="mt-2 text-xs text-gray-500">
            Update an order to <strong>SHIPPED</strong> to lock customer
            cancellation, or mark <strong>DELIVERED</strong> to complete COD
            payment.
          </p>

          <div className="mt-4 max-h-[460px] space-y-3 overflow-y-auto pr-1">
            {ordersError && (
              <p className="mb-3 rounded-lg bg-red-50 p-3 text-xs font-semibold text-red-700">
                {ordersError}
              </p>
            )}
            {ordersLoading ? (
              <p className="py-6 text-center text-sm text-gray-500">
                Loading orders...
              </p>
            ) : adminOrders.length === 0 ? (
              <div className="rounded-xl bg-gray-50 p-6 text-center text-xs text-gray-500">
                <ShieldCheck className="mx-auto h-8 w-8 text-gray-300" />
                <p className="mt-2">
                  No orders yet. Place an order from the Shop tab to manage it
                  here.
                </p>
              </div>
            ) : (
              adminOrders.map((order) => (
                <div
                  key={order.id}
                  className="rounded-xl border border-gray-200 p-3.5 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <strong className="text-gray-900">{order.id}</strong>
                    <span className="font-bold text-gray-900">
                      ₹{order.totalAmount} • {order.paymentMethod}
                    </span>
                  </div>
                  <p className="mt-1 text-gray-500">
                    {order.address.fullName} ({order.address.city}) •{" "}
                    {order.items.map((i) => `${i.size}×${i.quantity}`).join(", ")}
                  </p>

                  {order.orderStatus === "CANCELLED" ? (
                    <p className="mt-2 font-semibold text-red-600">
                      Cancelled ({order.cancelReason})
                    </p>
                  ) : (
                    <div className="mt-2.5 flex items-center gap-2">
                      <span className="text-gray-600">Status:</span>
                      <select
                        value={order.orderStatus}
                        onChange={(e) =>
                          handleStatusChange(
                            order.id,
                            e.target.value as OrderStatus
                          )
                        }
                        className="flex-1 rounded-lg border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-800"
                      >
                        {STATUS_FLOW.map((st) => (
                          <option key={st} value={st}>
                            {st.replaceAll("_", " ")}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Manage Existing Dresses (Edit / Restock / Delete) */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
          <div className="flex items-center gap-2">
            <ImagePlus className="h-5 w-5 text-brand-600" />
            <h3 className="text-base font-bold text-gray-900">
              Manage Dresses &amp; Stock ({products.length})
            </h3>
          </div>
          <span className="text-xs text-gray-500">
            Edit prices, upload new photos, restock sizes, or delete items
          </span>
        </div>

        <div className="mt-4 divide-y divide-gray-100">
          {products.map((product) => (
            <div
              key={product.id}
              className="flex flex-wrap items-center justify-between gap-4 py-3.5"
            >
              <div className="flex items-center gap-3">
                <img
                  src={product.image}
                  alt={product.title}
                  className="h-16 w-14 rounded-lg border bg-gray-50 object-contain"
                />
                <div>
                  <p className="text-xs font-semibold text-brand-600">
                    {product.category}
                  </p>
                  <h4 className="text-sm font-bold text-gray-900">
                    {product.title}
                  </h4>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <strong className="text-gray-900">₹{product.price}</strong>
                    <span className="text-gray-400 line-through">
                      ₹{product.mrp}
                    </span>
                    <span className="text-gray-300">|</span>
                    {(Object.entries(product.sizes) as [DressSize, number][]).map(
                      ([sz, qty]) => (
                        <span
                          key={sz}
                          className={`rounded px-1.5 py-0.5 text-[11px] font-semibold ${
                            qty > 0
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-red-50 text-red-600"
                          }`}
                        >
                          {sz}: {qty}
                        </span>
                      )
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => openEditModal(product)}
                  className="inline-flex items-center gap-1 rounded-lg border border-brand-600 px-3 py-1.5 text-xs font-bold text-brand-600 hover:bg-brand-50"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Edit / Restock
                </button>
                <button
                  onClick={() => setDeleteTarget(product)}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Edit / Restock Dress Modal */}
      {editProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <form
            onSubmit={handleSaveEdit}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-bold text-gray-900">
                Edit &amp; Restock Dress
              </h3>
              <button
                type="button"
                onClick={() => setEditProduct(null)}
                className="rounded-full p-1 hover:bg-gray-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex items-center gap-3 rounded-xl border bg-gray-50 p-3">
              <img
                src={editImage}
                alt={editTitle}
                className="h-16 w-14 rounded-lg border bg-white object-contain"
              />
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg bg-brand-600 px-3 py-2 text-xs font-bold text-white hover:bg-brand-700">
                <Upload className="h-3.5 w-3.5" />
                {uploadingEdit ? "Uploading..." : "Change Dress Photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploadingEdit}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      uploadDressPhoto(
                        f,
                        (url) => setEditImage(url),
                        setUploadingEdit,
                        (m) => setEditError(m)
                      );
                    }
                  }}
                />
              </label>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600">
                Title
              </label>
              <input
                required
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="text-xs font-semibold text-gray-600">
                  Category
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as Category)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-2 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600">
                  Fabric
                </label>
                <input
                  type="text"
                  value={editFabric}
                  onChange={(e) => setEditFabric(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-2.5 py-2 text-xs"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600">
                  Color
                </label>
                <input
                  type="text"
                  value={editColor}
                  onChange={(e) => setEditColor(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-2.5 py-2 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-gray-600">
                  Selling Price (₹)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  value={editPrice}
                  onChange={(e) => setEditPrice(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-gray-600">
                  MRP (₹)
                </label>
                <input
                  required
                  type="number"
                  min={1}
                  value={editMrp}
                  onChange={(e) => setEditMrp(e.target.value)}
                  className="mt-1 w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-gray-600">
                Restock Sizes
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-2 sm:grid-cols-5">
                {(Object.keys(editSizes) as DressSize[]).map((sz) => (
                  <div key={sz}>
                    <span className="block text-center text-[11px] font-bold text-gray-600">
                      {sz}
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={editSizes[sz] ?? 0}
                      onChange={(e) =>
                        setEditSizes({
                          ...editSizes,
                          [sz]: Math.max(0, Number(e.target.value) || 0),
                        })
                      }
                      className="mt-1 w-full rounded-lg border border-gray-300 px-2 py-1.5 text-center text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>

            {editError && (
              <p className="text-xs font-semibold text-red-600">{editError}</p>
            )}

            <div className="flex gap-3 pt-1">
              <button
                type="button"
                onClick={() => setEditProduct(null)}
                className="flex-1 rounded-xl border border-gray-300 py-2.5 text-xs font-bold text-gray-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit || uploadingEdit}
                className="flex-1 rounded-xl bg-brand-600 py-2.5 text-xs font-bold text-white hover:bg-brand-700"
              >
                {savingEdit ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl">
            <h3 className="text-base font-bold text-gray-900">
              Delete Dress?
            </h3>
            <p className="mt-2 text-xs text-gray-600">
              Are you sure you want to remove{" "}
              <strong>{deleteTarget.title}</strong> from your store?
            </p>
            <div className="mt-5 flex gap-3">
              <button
                onClick={() => setDeleteTarget(null)}
                className="flex-1 rounded-xl border border-gray-300 py-2 text-xs font-bold text-gray-700"
              >
                Keep
              </button>
              <button
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="flex-1 rounded-xl bg-red-600 py-2 text-xs font-bold text-white hover:bg-red-700"
              >
                {deleting ? "Deleting..." : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
