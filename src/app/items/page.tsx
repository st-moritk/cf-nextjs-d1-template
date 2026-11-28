import { asc } from "drizzle-orm";
import { PageTitle } from "@/components/page-title";
import { getDb } from "@/db/client";
import { items } from "@/db/schema";
import { formatDateTimeJst } from "@/lib/format";
import { addItem, deleteItem, updateQuantity } from "./actions";

// DB を読むページは必ず動的にする（ビルド時に D1 へつなぎに行かないように）
export const dynamic = "force-dynamic";

export default async function ItemsPage() {
  const db = await getDb();
  const rows = await db.select().from(items).orderBy(asc(items.name));

  return (
    <div>
      <PageTitle title="品目" />

      <form action={addItem} className="card mb-6 flex flex-wrap items-end gap-3 p-4">
        <label className="flex flex-col gap-1 text-sm font-bold">
          名前
          <input name="name" required maxLength={100} className="input w-64" />
        </label>
        <label className="flex flex-col gap-1 text-sm font-bold">
          数量
          <input name="quantity" type="number" min={0} required defaultValue={0} className="input w-28" />
        </label>
        <button className="btn-primary">追加</button>
      </form>

      <div className="card overflow-hidden">
        <table className="table">
          <thead>
            <tr>
              <th>名前</th>
              <th className="w-64">数量</th>
              <th>更新日時</th>
              <th className="w-20" />
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="py-8 text-center text-gray-500">
                  まだ登録されていません
                </td>
              </tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td className="font-bold">{r.name}</td>
                <td>
                  <form action={updateQuantity} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <input
                      name="quantity"
                      type="number"
                      min={0}
                      required
                      defaultValue={r.quantity}
                      aria-label={`${r.name} の数量`}
                      className="input w-28 text-right"
                    />
                    <button className="btn-secondary py-1.5">直す</button>
                  </form>
                </td>
                <td className="whitespace-nowrap text-gray-600">{formatDateTimeJst(r.updatedAt)}</td>
                <td className="text-right">
                  <form action={deleteItem}>
                    <input type="hidden" name="id" value={r.id} />
                    <button className="text-sm text-red-700 hover:underline">削除</button>
                  </form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
