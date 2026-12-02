import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { Category } from "@/types/shop";

const ALLOWED_CATEGORIES: Category[] = [
  "Women Ethnic",
  "Kurtis & Sets",
  "Sarees",
  "Western Dresses",
  "Men's Wear",
  "Kids Wear",
];

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Admin login required to edit dresses." },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const body = await req.json();
    const db = await readDb();
    const product = db.products.find((p) => p.id === id);

    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    if (body.category !== undefined) {
      if (!ALLOWED_CATEGORIES.includes(body.category)) {
        return NextResponse.json(
          {
            error:
              "Invalid category. Footwear is not available on this clothing store.",
          },
          { status: 400 }
        );
      }
      product.category = body.category;
    }

    if (typeof body.title === "string" && body.title.trim()) {
      product.title = body.title.trim();
    }
    if (typeof body.description === "string" && body.description.trim()) {
      product.description = body.description.trim();
    }
    if (typeof body.fabric === "string" && body.fabric.trim()) {
      product.fabric = body.fabric.trim();
    }
    if (typeof body.color === "string" && body.color.trim()) {
      product.color = body.color.trim();
    }
    if (typeof body.image === "string" && body.image.trim()) {
      product.image = body.image.trim();
    }
    if (body.price !== undefined && Number(body.price) > 0) {
      product.price = Number(body.price);
    }
    if (body.mrp !== undefined && Number(body.mrp) > 0) {
      product.mrp = Number(body.mrp);
    }
    if (body.sizes && typeof body.sizes === "object") {
      product.sizes = body.sizes;
    }

    await writeDb(db);
    return NextResponse.json({ product });
  } catch {
    return NextResponse.json(
      { error: "Failed to update dress." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Admin login required to delete dresses." },
      { status: 401 }
    );
  }

  try {
    const { id } = await params;
    const db = await readDb();
    const idx = db.products.findIndex((p) => p.id === id);

    if (idx === -1) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    db.products.splice(idx, 1);
    await writeDb(db);

    return NextResponse.json({ deletedId: id });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete dress." },
      { status: 500 }
    );
  }
}
