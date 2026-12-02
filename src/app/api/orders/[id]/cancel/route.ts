import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await req.json().catch(() => ({}));
    const reason =
      typeof body.reason === "string" && body.reason.trim()
        ? body.reason.trim()
        : "Customer requested cancellation";

    const db = await readDb();
    const order = db.orders.find((o) => o.id === id);

    if (!order) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    if (order.orderStatus === "CANCELLED") {
      return NextResponse.json(
        { error: "Order is already cancelled." },
        { status: 400 }
      );
    }

    if (order.orderStatus !== "PLACED" && order.orderStatus !== "PACKED") {
      return NextResponse.json(
        {
          error: `Order cannot be cancelled because it is already ${order.orderStatus.replaceAll("_", " ")}.`,
        },
        { status: 409 }
      );
    }

    // Restore size-wise stock back to inventory
    for (const item of order.items) {
      const product = db.products.find((p) => p.id === item.productId);
      if (product) {
        product.sizes[item.size] = (product.sizes[item.size] ?? 0) + item.quantity;
      }
    }

    order.orderStatus = "CANCELLED";
    order.cancelReason = reason;
    order.updatedAt = new Date().toISOString();

    if (order.paymentMethod === "ONLINE" && order.paymentStatus === "PAID") {
      order.paymentStatus = "REFUND_INITIATED";
    }

    await writeDb(db);
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json(
      { error: "Failed to cancel order." },
      { status: 500 }
    );
  }
}
