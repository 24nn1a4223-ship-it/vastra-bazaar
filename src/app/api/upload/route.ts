import fs from "fs/promises";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/adminAuth";
import { getSupabaseConfig, UPLOAD_DIR } from "@/lib/db";

const MAX_BYTES = 5 * 1024 * 1024;

const ALLOWED_EXT: Record<string, string> = {
  "image/jpeg": ".jpg",
  "image/jpg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

export async function POST(req: NextRequest) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json(
      { error: "Admin login required to upload photos." },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please select an image file." },
        { status: 400 }
      );
    }

    const ext = ALLOWED_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP, or GIF images are allowed." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "Image size must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const rawBase = path
      .basename(file.name, path.extname(file.name))
      .replace(/[^a-zA-Z0-9_-]/g, "-")
      .slice(0, 40);
    const safeName = `${Date.now()}-${rawBase || "dress"}${ext}`;
    const bytes = Buffer.from(await file.arrayBuffer());
    const supabase = getSupabaseConfig();

    if (supabase) {
      const uploadResponse = await fetch(
        `${supabase.url}/storage/v1/object/product-images/${encodeURIComponent(safeName)}`,
        {
          method: "POST",
          headers: {
            apikey: supabase.serviceRoleKey,
            Authorization: `Bearer ${supabase.serviceRoleKey}`,
            "Content-Type": file.type,
            "x-upsert": "false",
          },
          body: bytes,
        }
      );
      if (!uploadResponse.ok) {
        throw new Error(
          `Supabase image upload failed (${uploadResponse.status}).`
        );
      }

      return NextResponse.json(
        {
          url: `${supabase.url}/storage/v1/object/public/product-images/${encodeURIComponent(safeName)}`,
        },
        { status: 201 }
      );
    }

    await fs.mkdir(UPLOAD_DIR, { recursive: true });
    await fs.writeFile(path.join(UPLOAD_DIR, safeName), bytes);

    return NextResponse.json(
      { url: `/api/uploads/${safeName}` },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Failed to upload image." },
      { status: 500 }
    );
  }
}
