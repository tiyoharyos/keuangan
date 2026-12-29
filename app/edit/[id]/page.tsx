import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import TransactionForm from "@/components/TransactionForm";
import { createClient } from "@/lib/supabase/server";

async function EditContent({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = await createClient();
  const { data } = await supabase
    .from("transactions")
    .select("id, type, amount, category, note, date")
    .eq("id", Number(id))
    .single();
  if (!data) notFound();

  return (
    <>
      <h1 className="text-xl font-semibold">Ubah transaksi</h1>
      <TransactionForm today={data.date} userId="edit" initial={data} />
    </>
  );
}

function EditSkeleton() {
  return (
    <>
      <div className="h-7 w-40 rounded-full bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-64 rounded-3xl bg-zinc-200 dark:bg-zinc-800" />
    </>
  );
}

export default function Edit({ params }: { params: Promise<{ id: string }> }) {
  return (
    <main className="mx-auto flex max-w-md flex-col gap-4 p-4">
      <Link className="text-sm underline" href="/">Kembali</Link>
      <Suspense fallback={<EditSkeleton />}>
        <EditContent params={params} />
      </Suspense>
    </main>
  );
}
