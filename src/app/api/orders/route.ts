import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { CartItem, DeliveryAddress, Order, PaymentMethod } from "@/types/shop";

export async function GET() {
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
      paymentId,
    }: {
      items: CartItem[];
      address: DeliveryAddress;
      paymentMethod: PaymentMethod;
      paymentId?: string;
    } = body;

    if (!items || items.length === 0) {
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

    if (paymentMethod === "ONLINE" && !paymentId) {
      return NextResponse.json(
        { error: "Online payment verification failed." },
        { status: 400 }
      );
    }

    const db = await readDb();

    let totalAmount = 0;
    let totalSavings = 0;
    const orderItems: Order["items"] = [];

    // Validate stock for every dress size before deducting
    for (const cartItem of items) {
      const product = db.products.find((p) => p.id === cartItem.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Product ${cartItem.title} not found.` },
          { status: 404 }
        );
      }

      const available = product.sizes[cartItem.size] ?? 0;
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

    // Deduct stock size-wise
    for (const item of orderItems) {
      const product = db.products.find((p) => p.id === item.productId)!;
      product.sizes[item.size] = (product.sizes[item.size] ?? 0) - item.quantity;
    }

    const now = new Date().toISOString();
    const order: Order = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      items: orderItems,
      totalAmount,
      totalSavings,
      address,
      paymentMethod,
      paymentStatus: paymentMethod === "ONLINE" ? "PAID" : "PENDING",
      paymentId: paymentMethod === "ONLINE" ? paymentId : undefined,
      orderStatus: "PLACED",
      createdAt: now,
      updatedAt: now,
    };

    db.orders.unshift(order);
    await writeDb(db);

    return NextResponse.json({ order }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Unable to place order. Please try again." },
      { status: 500 }
    );
  }
}
