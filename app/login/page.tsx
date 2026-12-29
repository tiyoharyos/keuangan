import { Suspense } from "react";
import Link from "next/link";
import { authenticate } from "../actions";

async function LoginMessage({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  const { msg } = await searchParams;
  if (!msg) return null;
  return <p role="alert" className="text-sm text-rose-600">{msg}</p>;
}

export default function Login({ searchParams }: { searchParams: Promise<{ msg?: string }> }) {
  return (
    <main className="mx-auto flex min-h-dvh max-w-sm flex-col justify-center gap-4 p-6">
      <h1 className="text-2xl font-semibold">Catatan Uang</h1>
      <Suspense fallback={null}>
        <LoginMessage searchParams={searchParams} />
      </Suspense>
      <form action={authenticate} className="flex flex-col gap-3">
        <input className="field" name="email" type="email" placeholder="Email" required />
        <input className="field" name="password" type="password" placeholder="Kata sandi" minLength={6} required />
        <button className="btn" name="mode" value="signin">Masuk</button>
      </form>
      <Link href="/register" className="p-2 text-center text-sm underline">Daftar akun baru</Link>
    </main>
  );
}
