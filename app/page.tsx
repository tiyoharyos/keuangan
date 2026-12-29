import { Suspense } from "react";
import Link from "next/link";
import { io } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import TransactionForm from "@/components/TransactionForm";
import { CATEGORIES } from "@/lib/categories";
import { deleteTransaction, setBudget, signOut } from "./actions";

const rupiah = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });

type Search = { bulan?: string; q?: string; jenis?: string };

function PageSkeleton() {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-4">
      <header className="flex items-center justify-between">
        <div className="h-7 w-40 rounded-full bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-9 w-20 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      </header>
      <div className="h-40 rounded-3xl bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-56 rounded-3xl bg-zinc-200 dark:bg-zinc-800" />
    </main>
  );
}

async function HomeContent({ searchParams }: { searchParams: Promise<Search> }) {
  await io();
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const { bulan, q = "", jenis = "" } = await searchParams;
  const month = /^\d{4}-(0[1-9]|1[0-2])$/.test(bulan ?? "") ? bulan! : today.slice(0, 7);
  const [y, m] = month.split("-").map(Number);
  const next = new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10);

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("transactions")
    .select("id, type, amount, category, note, date")
    .gte("date", `${month}-01`)
    .lt("date", next)
    .order("date", { ascending: false })
    .order("id", { ascending: false });
  if (error) throw new Error(error.message);

  const sum = (type: string) => data.filter((t) => t.type === type).reduce((a, t) => a + t.amount, 0);
  const income = sum("income");
  const expense = sum("expense");
  const totals: Record<string, number> = {};
  for (const t of data) if (t.type === "expense") totals[t.category] = (totals[t.category] ?? 0) + t.amount;
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims.sub ?? "";

  const [{ data: balance }, { data: budgetRows }] = await Promise.all([
    supabase.rpc("balance"),
    supabase.from("budgets").select("category, amount"),
  ]);
  const limits: Record<string, number> = Object.fromEntries((budgetRows ?? []).map((b) => [b.category, b.amount]));
  const needle = q.toLowerCase();
  const list = data.filter(
    (t) => (!jenis || t.type === jenis) && `${t.category} ${t.note}`.toLowerCase().includes(needle),
  );
  const monthLabel = new Date(Date.UTC(y, m - 1, 1)).toLocaleDateString("id-ID", { month: "long", year: "numeric", timeZone: "UTC" });

  return (
    <main className="mx-auto flex max-w-md flex-col gap-5 p-4 pb-10">
      <header className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-2xl bg-emerald-700 text-lg font-bold text-white shadow-sm">Rp</span>
          <div>
            <h1 className="text-lg font-semibold leading-tight">Catatan Uang</h1>
            <p className="text-xs capitalize opacity-60">{monthLabel}</p>
          </div>
        </div>
        <form action={signOut}>
          <button className="btn-ghost">Keluar</button>
        </form>
      </header>

      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-700 via-emerald-800 to-teal-900 p-5 text-white shadow-lg shadow-emerald-900/20">
        <div className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/10 blur-2xl" />
        <p className="text-xs font-medium uppercase tracking-wide text-emerald-100/80">Saldo total</p>
        <p className="mt-1 text-3xl font-bold tabular-nums">{rupiah.format(balance ?? 0)}</p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
            <p className="flex items-center gap-1.5 text-xs text-emerald-50/80">
              <span className="size-1.5 rounded-full bg-emerald-300" /> Masuk bulan ini
            </p>
            <p className="mt-1 truncate font-semibold tabular-nums">{rupiah.format(income)}</p>
          </div>
          <div className="rounded-2xl bg-white/10 p-3 backdrop-blur-sm">
            <p className="flex items-center gap-1.5 text-xs text-emerald-50/80">
              <span className="size-1.5 rounded-full bg-rose-300" /> Keluar bulan ini
            </p>
            <p className="mt-1 truncate font-semibold tabular-nums">{rupiah.format(expense)}</p>
          </div>
        </div>
        <p className="mt-4 flex items-center justify-between border-t border-white/15 pt-3 text-sm">
          <span className="text-emerald-50/80">Selisih bulan ini</span>
          <span className={`font-semibold tabular-nums ${income - expense < 0 ? "text-rose-200" : "text-white"}`}>
            {rupiah.format(income - expense)}
          </span>
        </p>
      </section>

      <form className="card flex flex-col gap-3 p-4">
        <p className="text-sm font-medium">Filter</p>
        <div className="grid grid-cols-2 gap-2">
          <input className="field" type="month" name="bulan" defaultValue={month} aria-label="Bulan" />
          <select className="field" name="jenis" defaultValue={jenis} aria-label="Jenis">
            <option value="">Semua jenis</option>
            <option value="income">Masuk</option>
            <option value="expense">Keluar</option>
          </select>
          <input className="field col-span-2" name="q" defaultValue={q} placeholder="Cari kategori atau catatan" />
        </div>
        <button className="btn">Tampilkan</button>
      </form>

      <section className="card flex flex-col gap-4 p-4">
        <h2 className="font-semibold">Tambah transaksi</h2>
        <TransactionForm today={today} userId={userId} />
      </section>

      <section className="card flex flex-col gap-4 p-4">
        <h2 className="font-semibold">Pengeluaran dan anggaran</h2>
        {CATEGORIES.expense.filter((c) => totals[c] || limits[c]).length === 0 && (
          <p className="text-sm opacity-60">Belum ada pengeluaran bulan ini.</p>
        )}
        <div className="flex flex-col gap-3.5">
          {CATEGORIES.expense.filter((c) => totals[c] || limits[c]).map((c) => {
            const spent = totals[c] ?? 0;
            const limit = limits[c];
            const over = limit !== undefined && spent > limit;
            const pct = Math.min(100, (spent / (limit || expense)) * 100);
            return (
              <div key={c} className="text-sm">
                <p className="mb-1.5 flex items-baseline justify-between gap-2">
                  <span className="font-medium">
                    {c}
                    {over && <span className="ml-2 rounded-full bg-rose-100 px-2 py-0.5 text-[11px] font-medium text-rose-700 dark:bg-rose-950 dark:text-rose-300">Lewat anggaran</span>}
                  </span>
                  <span className="shrink-0 text-xs tabular-nums opacity-70">
                    {rupiah.format(spent)}{limit ? ` / ${rupiah.format(limit)}` : ""}
                  </span>
                </p>
                <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
                  <div className={`h-full rounded-full ${over ? "bg-rose-500" : "bg-emerald-600"}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            );
          })}
        </div>
        <form action={setBudget} className="flex flex-col gap-2 border-t border-zinc-200 pt-4 dark:border-zinc-800">
          <p className="text-xs font-medium opacity-70">Atur anggaran kategori</p>
          <div className="flex gap-2">
            <select className="field flex-1" name="category" aria-label="Kategori anggaran">
              {CATEGORIES.expense.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input className="field w-28" name="amount" type="number" inputMode="numeric" min="0" placeholder="Nominal" required />
          </div>
          <button className="btn-secondary">Simpan anggaran</button>
        </form>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Transaksi</h2>
          <a className="btn-ghost text-xs" href="/export">Unduh CSV</a>
        </div>
        {list.length === 0 && (
          <div className="card p-8 text-center">
            <p className="text-3xl">🧾</p>
            <p className="mt-2 text-sm font-medium">Belum ada transaksi</p>
            <p className="mt-1 text-xs opacity-60">Tambahkan transaksi pertama bulan ini.</p>
          </div>
        )}
        <ul className="card divide-y divide-zinc-200 dark:divide-zinc-800">
          {list.map((t) => (
            <li key={t.id} className="flex items-center gap-3 p-3">
              <span className={`flex size-10 shrink-0 items-center justify-center rounded-2xl text-sm font-bold ${t.type === "income" ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300" : "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300"}`}>
                {t.type === "income" ? "↓" : "↑"}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{t.category}</p>
                <p className="truncate text-xs opacity-60">{t.date}{t.note ? ` · ${t.note}` : ""}</p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                <span className={`text-sm font-semibold tabular-nums ${t.type === "income" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400"}`}>
                  {t.type === "income" ? "+" : "−"}{rupiah.format(t.amount)}
                </span>
                <div className="flex items-center gap-2">
                  <Link className="text-[11px] underline opacity-70" href={`/edit/${t.id}`}>Ubah</Link>
                  <form action={deleteTransaction}>
                    <input type="hidden" name="id" value={t.id} />
                    <button className="text-[11px] underline opacity-70">Hapus</button>
                  </form>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default function Home({ searchParams }: { searchParams: Promise<Search> }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <HomeContent searchParams={searchParams} />
    </Suspense>
  );
}
