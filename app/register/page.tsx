import { Suspense } from "react";
import Link from "next/link";
import { register } from "../actions";

async function RegisterMessage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  if (!msg) return null;
  return <p role="alert" className="text-sm text-rose-600">{msg}</p>;
}

export default function Register({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Daftar Akun</h1>
      <Suspense fallback={null}>
        <RegisterMessage searchParams={searchParams} />
      </Suspense>
      <form action={register} className="flex flex-col gap-3">
        <input className="field" name="email" type="email" placeholder="Email" required />
        <input className="field" name="password" type="password" placeholder="Kata sandi (min. 6 karakter)" minLength={6} required />
        <input className="field" name="confirm" type="password" placeholder="Ulangi kata sandi" minLength={6} required />
        <button className="btn">Daftar akun</button>
      </form>
      <Link href="/login" className="p-2 text-center text-sm underline">Sudah punya akun? Masuk</Link>
    </main>
  );
}
