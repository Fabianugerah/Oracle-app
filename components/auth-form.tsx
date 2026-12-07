"use client";

import { useState } from "react";
import Link from "next/link";
import { useFormStatus } from "react-dom";
import { Newsreader } from "next/font/google";
import ThemeToggle from "@/components/theme-toggle";

const serif = Newsreader({ subsets: ["latin"], weight: ["300", "400"] });

type Props = {
  mode: "login" | "register";
  action: (formData: FormData) => void | Promise<void>;
  error?: string;
};

function SubmitButton({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      className="h-12 w-full rounded-full bg-black text-sm font-medium text-white transition hover:opacity-90 disabled:opacity-60 dark:bg-white dark:text-black"
    >
      {pending ? "Memproses..." : label}
    </button>
  );
}

export default function AuthForm({ mode, action, error }: Props) {
  const [show, setShow] = useState(false);
  const isLogin = mode === "login";

  const field =
    "h-12 w-full rounded-full bg-black/5 px-5 text-sm outline-none placeholder:text-black/50 focus:ring-1 focus:ring-black/30 dark:bg-white/10 dark:placeholder:text-white/50 dark:focus:ring-white/30";

  return (
    <main className="relative grid min-h-screen place-items-center overflow-hidden p-4">
        
      <div className="absolute right-4 top-4">
        <ThemeToggle />
      </div>

      {/* Kartu */}
      <div className="relative flex min-h-[34rem] w-full max-w-sm flex-col items-center rounded-3xl border border-black/10 bg-black/[0.03] px-8 py-12 backdrop-blur-xl dark:border-white/10 dark:bg-white/[0.04]">

        <h1 className={`${serif.className} mt-5 text-3xl font-light`}>
          {isLogin ? "Welcome back" : "Welcome to Cosmos"}
        </h1>
        <p className="mt-2 text-xs opacity-60">
          {isLogin ? "Masuk ke akun kamu" : "Mulai dengan membuat akun"}
        </p>

        <form action={action} className="mt-10 flex w-full flex-1 flex-col">
          <div className="space-y-3">
            <input
              name="email"
              type="email"
              placeholder="Email"
              autoComplete="email"
              required
              className={field}
            />
            <div className="relative">
              <input
                name="password"
                type={show ? "text" : "password"}
                placeholder="Password"
                autoComplete={isLogin ? "current-password" : "new-password"}
                minLength={6}
                required
                className={`${field} pr-12`}
              />
              <button
                type="button"
                onClick={() => setShow(!show)}
                aria-label={show ? "Sembunyikan password" : "Tampilkan password"}
                className="absolute right-4 top-1/2 -translate-y-1/2 opacity-60 hover:opacity-100"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                  <circle cx="12" cy="12" r="3" />
                  {!show && <path d="M3 3l18 18" />}
                </svg>
              </button>
            </div>
          </div>

          {error && <p className="mt-3 text-center text-xs underline">{error}</p>}

          <p className="mt-3 text-center text-xs opacity-50">
            By continuing, you agree to our <br />
            <span className="font-bold">Terms</span> and <span className="font-bold">Privacy Policy</span>
          </p>

          <div className="mt-auto space-y-4 pt-10">
            <SubmitButton label="Continue" />
            <p className="text-center text-xs opacity-70">
              {isLogin ? "Belum punya akun? " : "Sudah punya akun? "}
              <Link href={isLogin ? "/register" : "/login"} className="underline">
                {isLogin ? "Daftar" : "Masuk"}
              </Link>
            </p>
          </div>
        </form>
      </div>
    </main>
  );
}