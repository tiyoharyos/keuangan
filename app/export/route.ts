import { createClient } from "@/lib/supabase/server";

// Awalan ' mencegah teks dibaca sebagai rumus oleh Excel
const cell = (v: unknown) => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;

export async function GET() {
  const supabase = await createClient();
  const rows: unknown[][] = [["Tanggal", "Jenis", "Kategori", "Nominal", "Catatan"]];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase
      .from("transactions")
      .select("date, type, category, amount, note")
      .order("date")
      .order("id")
      .range(from, from + 999);
    if (error) return new Response(error.message, { status: 500 });
    rows.push(...data.map((t) => [t.date, t.type === "income" ? "Pemasukan" : "Pengeluaran", t.category, t.amount, t.note]));
    if (data.length < 1000) break;
  }
  return new Response("\uFEFF" + rows.map((r) => r.map(cell).join(",")).join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="transaksi.csv"',
    },
  });
}
