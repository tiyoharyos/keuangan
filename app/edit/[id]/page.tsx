import Link from "next/link";
import { notFound } from "next/navigation";
import TransactionForm from "@/components/TransactionForm";
import { createClient } from "@/lib/supabase/server";

export default async function Edit({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("transactions")
    .select("id, type, amount, category, note, date")
    .eq("id", Number(id))
    .single();
  if (!data) notFound();

  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <Link className="text-sm underline" href="/">Kembali</Link>
      <h1 className="text-xl font-semibold">Ubah transaksi</h1>
      <TransactionForm today={data.date} userId="edit" initial={data} />
    </main>
  );
}
