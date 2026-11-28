/** アプリ名とトップ画面のメニュー。新しい機能を足したらここに1行足す */
export const APP_NAME = "サンプルアプリ";

export const MENUS: { href: string; label: string; desc: string; ready: boolean }[] = [
  { href: "/items", label: "品目", desc: "一覧・追加・数量の修正（例）", ready: true },
  { href: "#", label: "準備中", desc: "次に作る機能", ready: false },
];
