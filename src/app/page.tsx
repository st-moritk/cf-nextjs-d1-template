import Link from "next/link";
import { MENUS } from "@/config/app";

export default function Home() {
  return (
    <div>
      <h1 className="mb-6 text-2xl font-bold">何をしますか？</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        {MENUS.map((m) =>
          m.ready ? (
            <Link
              key={m.label}
              href={m.href}
              className="card flex flex-col gap-1 p-8 transition hover:border-blue-600 hover:shadow-md"
            >
              <span className="text-3xl font-bold text-blue-800">{m.label}</span>
              <span className="text-gray-600">{m.desc}</span>
            </Link>
          ) : (
            <div key={m.label} aria-disabled className="card flex cursor-not-allowed flex-col gap-1 p-8 opacity-50">
              <span className="text-3xl font-bold text-gray-500">{m.label}</span>
              <span className="text-gray-500">{m.desc}</span>
            </div>
          ),
        )}
      </div>
    </div>
  );
}
