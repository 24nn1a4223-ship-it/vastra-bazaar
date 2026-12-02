import { NextRequest, NextResponse } from "next/server";
import { readDb, writeDb } from "@/lib/db";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { Category, Product } from "@/types/shop";

const ALLOWED_CATEGORIES: Category[] = [
  "Women Ethnic",
  "Kurtis & Sets",
  "Sarees",
  "Western Dresses",
  "Men's Wear",
  "Kids Wear",
];

export async function GET(req: NextRequest) {
  const db = await readDb();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const size = searchParams.get("size");
  const search = searchParams.get("search")?.trim().toLowerCase();

  let products = db.products;

  if (category && category !== "All") {
    products = products.filter((p) => p.category === category);
  }
  if (size && size !== "All") {
    products = products.filter(
      (p) => (p.sizes[size as keyof typeof p.sizes] ?? 0) > 0
    );
  }
  if (search) {
    products = products.filter(
      (p) =>
        p.title.toLowerCase().includes(search) ||
        p.category.toLowerCase().includes(search) ||
        p.fabric.toLowerCase().includes(search) ||
        p.color.toLowerCase().includes(search)
    );
  }

  return NextResponse.json({ products });
}

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Admin login required to add dresses." },
      { status: 401 }
    );
  }

  try {
    const body = await req.json();
    const { title, description, category, fabric, color, price, mrp, sizes, image } =
      body;

    if (!title || !category || !price || !mrp) {
      return NextResponse.json(
        { error: "Title, category, price, and MRP are required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_CATEGORIES.includes(category)) {
      return NextResponse.json(
        {
          error:
            "Invalid category. Footwear is not available on this clothing store.",
        },
        { status: 400 }
      );
    }

    const db = await readDb();
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      title: String(title).trim(),
      description:
        String(description || "").trim() ||
        "Comfortable stylish apparel crafted for everyday and festive occasions.",
      category,
      fabric: String(fabric || "Cotton Blend").trim(),
      color: String(color || "Multi").trim(),
      price: Number(price),
      mrp: Number(mrp),
      rating: 4.5,
      reviewsCount: 1,
      image: image || "/products/anarkali-kurti.svg",
      sizes: sizes || { S: 5, M: 10, L: 10, XL: 5, XXL: 5 },
      freeDelivery: true,
      codAvailable: true,
      returnDays: 7,
      createdAt: new Date().toISOString(),
    };

    db.products.unshift(newProduct);
    await writeDb(db);

    return NextResponse.json({ product: newProduct }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add product." },
      { status: 500 }
    );
  }
}
