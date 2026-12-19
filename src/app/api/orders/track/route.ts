import { NextRequest, NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      orderId?: unknown;
      phone?: unknown;
    };
    const orderId =
      typeof body.orderId === "string" ? body.orderId.trim() : "";
    const phone =
      typeof body.phone === "string" ? body.phone.replace(/\D/g, "") : "";

    if (!orderId || !phone || !/^\d{10}$/.test(phone)) {
      return NextResponse.json(
        { error: "Enter the order ID and the 10-digit mobile number used at checkout." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const order = db.orders.find(
      (candidate) =>
        candidate.id.toLowerCase() === orderId.toLowerCase() &&
        candidate.address.phone.replace(/\D/g, "") === phone
    );

    if (!order) {
      return NextResponse.json(
        { error: "No order found for that order ID and mobile number." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Unable to look up this order. Please try again." },
      { status: 500 }
    );
  }
}
