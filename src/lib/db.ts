import fs from "fs/promises";
import path from "path";
import { Product, ShopDatabase } from "@/types/shop";

const IS_VERCEL = process.env.VERCEL === "1";
const BUNDLED_DB_PATH = path.join(process.cwd(), "data", "db.json");
const DB_DIR = IS_VERCEL
  ? path.join("/tmp", "vastra-data")
  : path.join(process.cwd(), "data");
const DB_PATH = path.join(DB_DIR, "db.json");

export interface SupabaseConfig {
  url: string;
  serviceRoleKey: string;
}

interface ShopStateRow {
  version: number;
  data: ShopDatabase;
}

const databaseVersions = new WeakMap<ShopDatabase, number>();

export const UPLOAD_DIR = IS_VERCEL
  ? path.join("/tmp", "vastra-uploads")
  : path.join(process.cwd(), "data", "uploads");

const INITIAL_PRODUCTS: Product[] = [
  {
    id: "prod-anarkali-101",
    title: "Royal Magenta Embroidered Anarkali Kurti with Dupatta",
    description:
      "Flared festive Anarkali kurti crafted in breathable rayon fabric with intricate zari neck embroidery and matching lightweight dupatta. Ideal for festivals, weddings, and family functions.",
    category: "Women Ethnic",
    fabric: "Pure Rayon",
    color: "Magenta Pink",
    price: 549,
    mrp: 1299,
    rating: 4.4,
    reviewsCount: 1248,
    image: "/products/anarkali-kurti.svg",
    sizes: { S: 8, M: 15, L: 10, XL: 6, XXL: 0 },
    freeDelivery: true,
    codAvailable: true,
    returnDays: 7,
    createdAt: "2026-11-25T10:00:00.000Z",
  },
  {
    id: "prod-cotton-kurti-102",
    title: "Teal Floral Straight Cotton Kurti & White Palazzo Set",
    description:
      "Comfortable daily-wear pure cotton straight kurti paired with crisp white palazzo pants. Soft on skin for all-day office and college wear.",
    category: "Kurtis & Sets",
    fabric: "100% Cotton",
    color: "Teal Green",
    price: 429,
    mrp: 999,
    rating: 4.3,
    reviewsCount: 892,
    image: "/products/cotton-kurti.svg",
    sizes: { S: 12, M: 18, L: 14, XL: 9, XXL: 5 },
    freeDelivery: true,
    codAvailable: true,
    returnDays: 7,
    createdAt: "2026-11-25T10:05:00.000Z",
  },
  {
    id: "prod-saree-103",
    title: "Crimson Banarasi Zari Silk Saree with Unstitched Blouse",
    description:
      "Classic Banarasi silk-blend saree featuring rich golden zari borders and traditional pallu weave. Comes with a matching 0.8m unstitched blouse piece.",
    category: "Sarees",
    fabric: "Art Silk & Zari",
    color: "Crimson Red",
    price: 799,
    mrp: 1999,
    rating: 4.6,
    reviewsCount: 2150,
    image: "/products/banarasi-saree.svg",
    sizes: { "Free Size": 20 },
    freeDelivery: true,
    codAvailable: true,
    returnDays: 7,
    createdAt: "2026-11-25T10:10:00.000Z",
  },
  {
    id: "prod-midi-104",
    title: "Indigo Floral Belted Western A-Line Midi Dress",
    description:
      "Trendy western A-line midi dress with waist tie-up belt and vibrant floral print. Lightweight georgette with soft inner lining.",
    category: "Western Dresses",
    fabric: "Georgette",
    color: "Indigo Blue",
    price: 489,
    mrp: 1199,
    rating: 4.2,
    reviewsCount: 640,
    image: "/products/western-midi.svg",
    sizes: { S: 6, M: 10, L: 0, XL: 7, XXL: 4 },
    freeDelivery: true,
    codAvailable: true,
    returnDays: 7,
    createdAt: "2026-11-25T10:15:00.000Z",
  },
  {
    id: "prod-mens-shirt-105",
    title: "Men's Classic Washed Denim Casual Full-Sleeve Shirt",
    description:
      "Smart-casual slim-fit denim shirt for men with chest pocket and spread collar. Durable cotton twill weave suitable for outings and casual Fridays.",
    category: "Men's Wear",
    fabric: "Cotton Denim",
    color: "Royal Blue",
    price: 499,
    mrp: 1099,
    rating: 4.3,
    reviewsCount: 510,
    image: "/products/mens-shirt.svg",
    sizes: { S: 5, M: 14, L: 11, XL: 8, XXL: 3 },
    freeDelivery: true,
    codAvailable: true,
    returnDays: 7,
    createdAt: "2026-11-25T10:20:00.000Z",
  },
  {
    id: "prod-mens-kurta-106",
    title: "Men's Saffron Mandarin Collar Festive Kurta Pyjama",
    description:
      "Elegant festive cotton-silk kurta paired with comfortable white pyjama. Features golden button placket and breathable comfort.",
    category: "Men's Wear",
    fabric: "Cotton Silk",
    color: "Saffron Orange",
    price: 649,
    mrp: 1499,
    rating: 4.5,
    reviewsCount: 730,
    image: "/products/mens-kurta.svg",
    sizes: { S: 4, M: 9, L: 12, XL: 10, XXL: 6 },
    freeDelivery: true,
    codAvailable: true,
    returnDays: 7,
    createdAt: "2026-11-25T10:25:00.000Z",
  },
  {
    id: "prod-kids-frock-107",
    title: "Kids Sparkle Bow Party Net Frock Dress (Girls)",
    description:
      "Adorable purple party frock with golden waist bow and soft cotton inner lining so kids stay comfortable while looking festive.",
    category: "Kids Wear",
    fabric: "Soft Net & Cotton Lining",
    color: "Orchid Purple",
    price: 379,
    mrp: 899,
    rating: 4.6,
    reviewsCount: 418,
    image: "/products/kids-frock.svg",
    sizes: { S: 10, M: 12, L: 8, XL: 4 },
    freeDelivery: true,
    codAvailable: true,
    returnDays: 7,
    createdAt: "2026-11-25T10:30:00.000Z",
  },
  {
    id: "prod-lehenga-108",
    title: "Violet Bridal Velvet Embroidered Lehenga Choli Set",
    description:
      "Semi-stitched & ready-size designer lehenga choli with rich golden hem border. Perfect for sangeet, reception, and festive celebrations.",
    category: "Women Ethnic",
    fabric: "Silk Blend",
    color: "Deep Violet",
    price: 1199,
    mrp: 2999,
    rating: 4.7,
    reviewsCount: 985,
    image: "/products/lehenga-choli.svg",
    sizes: { S: 3, M: 6, L: 5, XL: 4, XXL: 2 },
    freeDelivery: true,
    codAvailable: true,
    returnDays: 7,
    createdAt: "2026-11-25T10:35:00.000Z",
  },
];

async function ensureDbExists(): Promise<void> {
  try {
    await fs.access(DB_PATH);
  } catch {
    await fs.mkdir(DB_DIR, { recursive: true });
    if (IS_VERCEL) {
      try {
        const bundled = await fs.readFile(BUNDLED_DB_PATH, "utf-8");
        await fs.writeFile(DB_PATH, bundled, "utf-8");
        return;
      } catch {
        // Fall through to INITIAL_PRODUCTS seed if bundled db.json is absent
      }
    }
    const seed: ShopDatabase = {
      products: INITIAL_PRODUCTS,
      orders: [],
    };
    await fs.writeFile(DB_PATH, JSON.stringify(seed, null, 2), "utf-8");
  }
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const url = process.env.SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url && !serviceRoleKey) {
    if (process.env.NODE_ENV === "production") {
      throw new Error("Supabase database credentials are required in production.");
    }
    return null;
  }

  if (!url || !serviceRoleKey) {
    throw new Error(
      "Both SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be configured."
    );
  }

  return { url: url.replace(/\/$/, ""), serviceRoleKey };
}

function supabaseHeaders(config: SupabaseConfig): HeadersInit {
  return {
    apikey: config.serviceRoleKey,
    Authorization: `Bearer ${config.serviceRoleKey}`,
    "Content-Type": "application/json",
  };
}

async function getInitialDatabase(): Promise<ShopDatabase> {
  try {
    const raw = await fs.readFile(BUNDLED_DB_PATH, "utf-8");
    const bundled = JSON.parse(raw) as ShopDatabase;
    if (!Array.isArray(bundled.products)) {
      throw new Error("Bundled product catalog is invalid.");
    }
    return { products: bundled.products, orders: [] };
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    return { products: INITIAL_PRODUCTS, orders: [] };
  }
}

async function readSupabaseDb(config: SupabaseConfig): Promise<ShopDatabase> {
  const endpoint = `${config.url}/rest/v1/shop_state`;
  const response = await fetch(`${endpoint}?id=eq.1&select=version,data`, {
    headers: supabaseHeaders(config),
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`Supabase database read failed (${response.status}).`);
  }

  const rows = (await response.json()) as ShopStateRow[];
  if (rows.length > 0) {
    databaseVersions.set(rows[0].data, rows[0].version);
    return rows[0].data;
  }

  const initialDatabase = await getInitialDatabase();
  const insertResponse = await fetch(endpoint, {
    method: "POST",
    headers: {
      ...supabaseHeaders(config),
      Prefer: "return=representation",
    },
    body: JSON.stringify({
      id: 1,
      version: 1,
      data: initialDatabase,
      updated_at: new Date().toISOString(),
    }),
  });

  if (insertResponse.status === 409) {
    return readSupabaseDb(config);
  }
  if (!insertResponse.ok) {
    throw new Error(`Supabase database initialization failed (${insertResponse.status}).`);
  }

  const insertedRows = (await insertResponse.json()) as ShopStateRow[];
  if (!insertedRows[0]) {
    throw new Error("Supabase did not return the initialized shop data.");
  }
  databaseVersions.set(insertedRows[0].data, insertedRows[0].version);
  return insertedRows[0].data;
}

export async function readDb(): Promise<ShopDatabase> {
  const supabase = getSupabaseConfig();
  if (supabase) return readSupabaseDb(supabase);

  await ensureDbExists();
  const raw = await fs.readFile(DB_PATH, "utf-8");
  return JSON.parse(raw) as ShopDatabase;
}

export async function writeDb(data: ShopDatabase): Promise<void> {
  const supabase = getSupabaseConfig();
  if (supabase) {
    const version = databaseVersions.get(data);
    if (version === undefined) {
      throw new Error("Shop data must be loaded before it can be saved.");
    }

    const response = await fetch(
      `${supabase.url}/rest/v1/shop_state?id=eq.1&version=eq.${version}`,
      {
        method: "PATCH",
        headers: {
          ...supabaseHeaders(supabase),
          Prefer: "return=representation",
        },
        body: JSON.stringify({
          version: version + 1,
          data,
          updated_at: new Date().toISOString(),
        }),
      }
    );
    if (!response.ok) {
      throw new Error(`Supabase database write failed (${response.status}).`);
    }

    const updatedRows = (await response.json()) as ShopStateRow[];
    if (!updatedRows[0]) {
      throw new Error("Shop data changed during this request; please retry.");
    }
    databaseVersions.set(data, updatedRows[0].version);
    return;
  }

  await fs.mkdir(DB_DIR, { recursive: true });
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}
