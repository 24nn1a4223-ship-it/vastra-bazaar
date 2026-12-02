import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { OrderStatus } from "@/types/shop";

const VALID_STATUSES: OrderStatus[] = [
  "PLACED",
  "PACKED",
  "SHIPPED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Admin login required to update order status." },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const nextStatus = body.orderStatus as OrderStatus;

    if (!VALID_STATUSES.includes(nextStatus)) {
      return NextResponse.json(
        { error: "Invalid order status." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const order = db.orders.find((o) => o.id === id);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.orderStatus === "CANCELLED") {
      return NextResponse.json(
        { error: "Cancelled orders cannot be updated." },
        { status: 409 }
      );
    }

    order.orderStatus = nextStatus;
    if (nextStatus === "DELIVERED" && order.paymentMethod === "COD") {
      order.paymentStatus = "PAID";
    }
    order.updatedAt = new Date().toISOString();

    await writeDb(db);
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order status." },
      { status: 500 }
    );
  }
}
