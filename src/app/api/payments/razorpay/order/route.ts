import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getRazorpayCredentials } from "@/lib/razorpay";
import { readDb } from "@/lib/db";
import { CartItem } from "@/types/shop";

export async function POST(req: NextRequest) {
  const credentials = getRazorpayCredentials();
  if (!credentials) {
    return NextResponse.json(
      { error: "Online payment is not configured yet." },
      { status: 503 }
    );
  }

  try {
    const body = (await req.json()) as { items?: CartItem[] };
    if (!Array.isArray(body.items) || body.items.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const db = await readDb();
    let totalAmount = 0;
    const cartKeys = new Set<string>();

    for (const item of body.items) {
      if (
        !item ||
        typeof item.productId !== "string" ||
        typeof item.size !== "string" ||
        !Number.isSafeInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return NextResponse.json(
          { error: "Invalid cart item." },
          { status: 400 }
        );
      }

      const cartKey = `${item.productId}:${item.size}`;
      if (cartKeys.has(cartKey)) {
        return NextResponse.json(
          { error: "Your cart contains duplicate items." },
          { status: 400 }
        );
      }
      cartKeys.add(cartKey);

      const product = db.products.find((candidate) => candidate.id === item.productId);
      if (!product) {
        return NextResponse.json(
          { error: "A product in your cart is no longer available." },
          { status: 404 }
        );
      }

      if (!Object.prototype.hasOwnProperty.call(product.sizes, item.size)) {
        return NextResponse.json(
          { error: "The selected dress size is unavailable." },
          { status: 400 }
        );
      }

      if ((product.sizes[item.size] ?? 0) < item.quantity) {
        return NextResponse.json(
          {
            error: `Only ${product.sizes[item.size] ?? 0} left for "${product.title}" in size ${item.size}.`,
          },
          { status: 409 }
        );
      }

      totalAmount += product.price * item.quantity;
    }

    if (!Number.isSafeInteger(totalAmount) || totalAmount < 1) {
      return NextResponse.json(
        { error: "The order total is invalid." },
        { status: 400 }
      );
    }

    const response = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${credentials.keyId}:${credentials.keySecret}`
        ).toString("base64")}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(totalAmount * 100),
        currency: "INR",
        receipt: `dress-${randomUUID().replace(/-/g, "")}`,
      }),
    });

    const razorpayOrder = (await response.json()) as {
      id?: string;
      amount?: number;
      currency?: string;
    };

    if (
      !response.ok ||
      !razorpayOrder.id ||
      razorpayOrder.amount !== Math.round(totalAmount * 100) ||
      razorpayOrder.currency !== "INR"
    ) {
      return NextResponse.json(
        { error: "Razorpay could not start the payment. Please try again." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      keyId: credentials.keyId,
      orderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
    });
  } catch {
    return NextResponse.json(
      { error: "Unable to connect to the payment service. Please try again." },
      { status: 502 }
    );
  }
}
