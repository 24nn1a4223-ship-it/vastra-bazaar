import { randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getRazorpayCredentials, verifyRazorpayPayment } from "@/lib/razorpay";
import { CartItem, DeliveryAddress, Order, PaymentMethod } from "@/types/shop";

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Admin login required to view all orders." },
      { status: 401 }
    );
  }

  const db = await readDb();
  const orders = [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );
  return NextResponse.json({ orders });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      items,
      address,
      paymentMethod,
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
    }: {
      items: CartItem[];
      address: DeliveryAddress;
      paymentMethod: PaymentMethod;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    } = body;

    if (!Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Your cart is empty." },
        { status: 400 }
      );
    }

    if (
      !address?.fullName?.trim() ||
      !address?.phone?.trim() ||
      !address?.pincode?.trim() ||
      !address?.city?.trim() ||
      !address?.addressLine?.trim()
    ) {
      return NextResponse.json(
        { error: "Please fill all delivery address details." },
        { status: 400 }
      );
    }

    if (paymentMethod !== "COD" && paymentMethod !== "ONLINE") {
      return NextResponse.json(
        { error: "Invalid payment method." },
        { status: 400 }
      );
    }

    const db = await readDb();

    let totalAmount = 0;
    let totalSavings = 0;
    const orderItems: Order["items"] = [];
    const cartKeys = new Set<string>();

    // Validate stock for every dress size before deducting
    for (const cartItem of items) {
      if (
        !cartItem ||
        typeof cartItem.productId !== "string" ||
        typeof cartItem.size !== "string" ||
        !Number.isSafeInteger(cartItem.quantity) ||
        cartItem.quantity < 1
      ) {
        return NextResponse.json(
          { error: "Invalid cart item." },
          { status: 400 }
        );
      }

      const cartKey = `${cartItem.productId}:${cartItem.size}`;
      if (cartKeys.has(cartKey)) {
        return NextResponse.json(
          { error: "Your cart contains duplicate items." },
          { status: 400 }
        );
      }
      cartKeys.add(cartKey);

      const product = db.products.find((p) => p.id === cartItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Product ${cartItem.title} not found.` },
          { status: 404 }
        );
      }

      const available = product.sizes[cartItem.size] ?? 0;
      if (!Object.prototype.hasOwnProperty.call(product.sizes, cartItem.size)) {
        return NextResponse.json(
          { error: "The selected dress size is unavailable." },
          { status: 400 }
        );
      }
      if (available < cartItem.quantity) {
        return NextResponse.json(
          {
            error: `Only ${available} left for "${product.title}" in size ${cartItem.size}.`,
          },
          { status: 409 }
        );
      }

      totalAmount += product.price * cartItem.quantity;
      totalSavings += Math.max(0, product.mrp - product.price) * cartItem.quantity;

      orderItems.push({
        productId: product.id,
        title: product.title,
        image: product.image,
        size: cartItem.size,
        quantity: cartItem.quantity,
        price: product.price,
      });
    }

    if (paymentMethod === "ONLINE") {
      if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return NextResponse.json(
          { error: "Online payment verification failed." },
          { status: 400 }
        );
      }

      if (db.orders.some((order) => order.paymentId === razorpayPaymentId)) {
        return NextResponse.json(
          { error: "This payment has already been used for an order." },
          { status: 409 }
        );
      }

      if (!getRazorpayCredentials()) {
        return NextResponse.json(
          { error: "Online payment is not configured yet." },
          { status: 503 }
        );
      }

      const paymentVerified = await verifyRazorpayPayment(
        razorpayOrderId,
        razorpayPaymentId,
        razorpaySignature,
        Math.round(totalAmount * 100)
      );
      if (!paymentVerified) {
        return NextResponse.json(
          { error: "Payment could not be verified. Please contact the store before trying again." },
          { status: 400 }
        );
      }
    }

    // Deduct stock size-wise
    for (const item of orderItems) {
      const product = db.products.find((p) => p.id === item.productId)!;
      product.sizes[item.size] = (product.sizes[item.size] ?? 0) - item.quantity;
    }

    const now = new Date().toISOString();
    const order: Order = {
      id: `ORD-${randomUUID().slice(0, 8).toUpperCase()}`,
      items: orderItems,
      totalAmount,
      totalSavings,
      address,
      paymentMethod,
      paymentStatus: paymentMethod === "ONLINE" ? "PAID" : "PENDING",
      paymentId: paymentMethod === "ONLINE" ? razorpayPaymentId : undefined,
      orderStatus: "PLACED",
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(order);
    await writeDb(db);

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to place order or verify payment. Please try again." },
      { status: 502 }
    );
  }
}
