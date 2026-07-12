"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

/** 6-digit OTP entry with a 60s resend cooldown. */
export function VerifyEmailForm() {
  const router = useRouter();
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(t);
  }, [cooldown]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);

    const res = await fetch("/api/auth/verify-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    if (!res.ok) {
      setLoading(false);
      const body = await res.json().catch(() => null);
      setError(body?.message ?? "Verification failed. Please try again.");
      return;
    }

    // Keep loading=true through the redirect so the button shows progress.
    router.push("/feedback");
    router.refresh();
  }

  async function onResend() {
    setError(null);
    setNotice(null);
    setResending(true);

    const res = await fetch("/api/auth/resend-otp", { method: "POST" });
    setResending(false);

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setError(body?.message ?? "Could not send a new code.");
      return;
    }

    setNotice("A new code is on its way.");
    setCooldown(60);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20">
          {error}
        </p>
      )}
      {notice && (
        <p className="rounded-md bg-green-50 p-3 text-sm text-green-700 ring-1 ring-green-600/10 dark:bg-green-500/10 dark:text-green-400 dark:ring-green-500/20">
          {notice}
        </p>
      )}

      <div>
        <label
          htmlFor="otp"
          className="block text-sm/6 font-medium text-gray-900 dark:text-white"
        >
          Verification code
        </label>
        <input
          id="otp"
          className="input mt-1.5 text-center text-2xl font-semibold tracking-[0.5em]"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={6}
          placeholder="••••••"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          required
        />
        <p className="mt-1.5 text-xs text-gray-500 dark:text-gray-400">
          The code expires 10 minutes after it was sent.
        </p>
      </div>

      <button
        type="submit"
        disabled={loading || code.length !== 6}
        className="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {loading ? "Verifying…" : "Verify email"}
      </button>

      <p className="text-center text-sm text-gray-500 dark:text-gray-400">
        Didn&apos;t get it?{" "}
        <button
          type="button"
          onClick={onResend}
          disabled={resending || cooldown > 0}
          className="font-semibold text-indigo-600 hover:text-indigo-500 disabled:cursor-not-allowed disabled:opacity-50 dark:text-indigo-400"
        >
          {cooldown > 0 ? `Resend in ${cooldown}s` : resending ? "Sending…" : "Resend code"}
        </button>
      </p>
    </form>
  );
}
