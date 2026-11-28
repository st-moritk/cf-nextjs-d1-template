import { expect, test } from "@playwright/test";

// 画面がひととおり動くかの最低限の確認。機能を足したらここにも足す。

test("トップから品目を開ける", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "何をしますか？" })).toBeVisible();
  await page.getByRole("link", { name: /品目/ }).click();
  await expect(page.getByRole("heading", { name: "品目" })).toBeVisible();
});

test("品目を追加・修正・削除できる", async ({ page }) => {
  const name = `e2e-${Date.now()}`;
  await page.goto("/items");

  await page.getByLabel("名前").fill(name);
  await page.getByLabel("数量", { exact: true }).fill("5");
  await page.getByRole("button", { name: "追加" }).click();
  const row = page.getByRole("row", { name: new RegExp(name) });
  await expect(row).toBeVisible();

  await row.getByLabel(`${name} の数量`).fill("7");
  await row.getByRole("button", { name: "直す" }).click();
  await expect(row.getByLabel(`${name} の数量`)).toHaveValue("7");

  await row.getByRole("button", { name: "削除" }).click();
  await expect(page.getByRole("row", { name: new RegExp(name) })).toHaveCount(0);
});

test("ヘルスチェックが DB につながる", async ({ request }) => {
  const res = await request.get("/api/health");
  expect(res.ok()).toBeTruthy();
  expect(await res.json()).toEqual({ ok: true });
});
