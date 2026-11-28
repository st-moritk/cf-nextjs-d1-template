import Link from "next/link";

/** 各画面の見出し。左に「戻る」、右に操作ボタンを置ける */
export function PageTitle({
  title,
  backHref = "/",
  backLabel = "メニューへ",
  children,
}: {
  title: string;
  backHref?: string;
  backLabel?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-6">
      <Link href={backHref} className="text-sm text-blue-700 hover:underline">
        ← {backLabel}
      </Link>
      <div className="mt-1 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">{title}</h1>
        {children && <div className="flex gap-2">{children}</div>}
      </div>
    </div>
  );
}
