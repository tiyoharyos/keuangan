"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { saveTransaction } from "@/app/actions";
import { CATEGORIES, type Draft } from "@/lib/categories";

export default function TransactionForm({ today, userId, initial }: { today: string; userId: string; initial?: Draft }) {
  const router = useRouter();
  const [type, setType] = useState<Draft["type"]>(initial?.type ?? "expense");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const key = `antrean:${userId}`;
  const read = (): Draft[] => JSON.parse(localStorage.getItem(key) ?? "[]");

  useEffect(() => {
    let running = false;
    async function sync() {
      if (running || !navigator.onLine) return;
      running = true;
      try {
        for (const draft of read()) {
          const error = await saveTransaction(draft);
          if (error) { setMessage(error); break; }
          localStorage.setItem(key, JSON.stringify(read().filter((d) => d.client_id !== draft.client_id)));
        }
      } catch {
        // dicoba lagi saat online
      }
      running = false;
    }
    sync();
    window.addEventListener("online", sync);
    return () => window.removeEventListener("online", sync);
  }, [key]);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const el = e.currentTarget;
    const f = new FormData(el);
    const draft: Draft = {
      id: initial?.id,
      client_id: initial ? undefined : crypto.randomUUID(),
      type,
      amount: Number(f.get("amount")),
      category: String(f.get("category")),
      note: String(f.get("note")),
      date: String(f.get("date")),
    };
    setBusy(true);
    setMessage("");
    try {
      if (!navigator.onLine) throw new Error("offline");
      const error = await saveTransaction(draft);
      if (error) setMessage(error);
      else if (initial) router.push("/");
      else el.reset();
    } catch {
      if (initial) setMessage("Perlu koneksi untuk mengubah transaksi.");
      else {
        localStorage.setItem(key, JSON.stringify([...read(), draft]));
        el.reset();
        setMessage("Disimpan di HP, dikirim saat online.");
      }
    }
    setBusy(false);
  }

  return (
    <form onSubmit={submit} className="grid grid-cols-2 gap-2.5">
      <select className="field" value={type} onChange={(e) => setType(e.target.value as Draft["type"])}>
        <option value="expense">Pengeluaran</option>
        <option value="income">Pemasukan</option>
      </select>
      <input className="field" name="amount" type="number" inputMode="numeric" min="1" step="1" placeholder="Nominal" defaultValue={initial?.amount} required />
      <select key={type} className="field" name="category" defaultValue={initial?.category}>
        {CATEGORIES[type].map((c) => <option key={c}>{c}</option>)}
      </select>
      <input className="field" name="date" type="date" defaultValue={initial?.date ?? today} required />
      <input className="field col-span-2" name="note" placeholder="Catatan (opsional)" maxLength={200} defaultValue={initial?.note} />
      <button className="btn col-span-2" disabled={busy}>{busy ? "Menyimpan…" : "Simpan transaksi"}</button>
      {message && <p role="status" className="col-span-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200">{message}</p>}
    </form>
  );
}
