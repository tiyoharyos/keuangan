"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Draft } from "@/lib/categories";

export async function authenticate(form: FormData) {
  const supabase = await createClient();
  const credentials = { email: String(form.get("email")), password: String(form.get("password")) };
  const isSignUp = form.get("mode") === "signup";
  const { data, error } = isSignUp
    ? await supabase.auth.signUp(credentials)
    : await supabase.auth.signInWithPassword(credentials);
  if (error) redirect(`/login?msg=${encodeURIComponent(error.message)}`);
  if (!data.session) redirect("/login?msg=Cek email untuk konfirmasi akun");
  redirect("/");
}

export async function register(form: FormData) {
  const email = String(form.get("email"));
  const password = String(form.get("password"));
  const confirm = String(form.get("confirm"));
  if (password !== confirm) redirect(`/register?msg=${encodeURIComponent("Kata sandi dan ulangannya tidak sama")}`);
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({ email, password });
  if (error) redirect(`/register?msg=${encodeURIComponent(error.message)}`);
  if (!data.session) redirect("/login?msg=Cek email untuk konfirmasi akun");
  redirect("/");
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}

export async function saveTransaction(t: Draft): Promise<string | null> {
  const supabase = await createClient();
  const row = {
    type: t.type,
    amount: t.amount,
    category: t.category,
    note: t.note.trim(),
    date: t.date,
  };
  const table = supabase.from("transactions");
  const { error } = t.id
    ? await table.update(row).eq("id", t.id)
    : await table.upsert({ ...row, client_id: t.client_id }, { onConflict: "client_id", ignoreDuplicates: true });
  if (error) return error.message;
  revalidatePath("/");
  return null;
}

export async function deleteTransaction(form: FormData) {
  const supabase = await createClient();
  const { error } = await supabase.from("transactions").delete().eq("id", Number(form.get("id")));
  if (error) throw new Error(error.message);
  revalidatePath("/");
}

export async function setBudget(form: FormData) {
  const supabase = await createClient();
  const category = String(form.get("category"));
  const amount = Number(form.get("amount"));
  const { error } = amount > 0
    ? await supabase.from("budgets").upsert({ category, amount }, { onConflict: "user_id,category" })
    : await supabase.from("budgets").delete().eq("category", category);
  if (error) throw new Error(error.message);
  revalidatePath("/");
}
