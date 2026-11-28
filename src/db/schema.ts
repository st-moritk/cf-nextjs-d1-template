import { sql } from "drizzle-orm";
import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

/**
 * 例：品目。自分のアプリの表に置き換える。
 * 変えたら `npm run db:generate` → `npm run db:migrate:local`。
 */
export const items = sqliteTable("items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull().unique(),
  quantity: integer("quantity").notNull().default(0),
  // D1 の datetime('now') は UTC。表示は lib/format.ts の formatDateTimeJst で日本時間にする
  updatedAt: text("updated_at")
    .notNull()
    .default(sql`(datetime('now'))`),
});
