/** 日本時間の今日を YYYY-MM-DD で返す（Workers は UTC で動くため） */
export function todayJst(offsetDays = 0): string {
  const d = new Date(Date.now() + offsetDays * 86_400_000);
  return new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Tokyo" }).format(d);
}

/** 2026-11-30 → 11/30(月) */
export function formatDate(ymd: string): string {
  const [y, m, d] = ymd.split("-").map(Number);
  const w = "日月火水木金土"[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
  return `${m}/${d}(${w})`;
}

/** D1 の datetime('now')（UTC, "YYYY-MM-DD HH:MM:SS"）→ 日本時間 "2026/11/28 10:30" */
export function formatDateTimeJst(utc: string): string {
  const d = new Date(utc.replace(" ", "T") + "Z");
  if (isNaN(d.getTime())) return utc;
  return new Intl.DateTimeFormat("ja-JP", {
    timeZone: "Asia/Tokyo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(d);
}

/** 棚番号の表示（通路-列-段） */
export function locationCode(l: { aisle: string; bay: string; level: string }) {
  return `${l.aisle}-${l.bay}-${l.level}`;
}
