"use server";

import { eq, sql } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db/client";
import { items } from "@/db/schema";

// Server Actions は POST で直接呼べる。入力は必ずここでチェックする。
// ログインはアプリに持たず、公開時に Cloudflare Access で入口を守る前提。

function parseQuantity(v: FormDataEntryValue | null): number | null {
  const n = Number(v);
  return Number.isInteger(n) && n >= 0 && n <= 9_999_999 ? n : null;
}

export async function addItem(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim().slice(0, 100);
  const quantity = parseQuantity(formData.get("quantity"));
  if (!name || quantity === null) return;

  const db = await getDb();
  await db.insert(items).values({ name, quantity }).onConflictDoNothing();
  revalidatePath("/items");
}

export async function updateQuantity(formData: FormData) {
  const id = Number(formData.get("id"));
  const quantity = parseQuantity(formData.get("quantity"));
  if (!Number.isInteger(id) || quantity === null) return;

  const db = await getDb();
  await db
    .update(items)
    .set({ quantity, updatedAt: sql`(datetime('now'))` })
    .where(eq(items.id, id));
  revalidatePath("/items");
}

export async function deleteItem(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id)) return;

  const db = await getDb();
  await db.delete(items).where(eq(items.id, id));
  revalidatePath("/items");
}
