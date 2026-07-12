"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { signIn, getSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

import { AuthShell } from "@/components/auth/AuthShell";
import { GoogleButton } from "@/components/auth/GoogleButton";

/** Shared login for users and admins (route: /login). */
function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const callbackUrl = params.get("callbackUrl");
  // NextAuth redirects auth failures here as /login?error=<code>.
  const rawError = params.get("error");
  const authError = rawError && rawError !== "undefined" ? rawError : null;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(
    authError
      ? authError === "Configuration"
        ? "Sign-in method not available. Please use email and password."
        : "Sign-in failed. Please try again."
      : null,
  );
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setLoading(false);
      setError("Invalid email or password.");
      return;
    }
    // Deliberately keep loading=true: the button stays "Signing in…" while
    // the destination page server-renders, so production shows progress.

    // Land by role when no explicit destination: admins → dashboard,
    // users → feedback form.
    if (callbackUrl) {
      router.push(callbackUrl);
      return;
    }
    const session = await getSession();
    router.push(session?.user?.role === "ADMIN" ? "/dashboard" : "/feedback");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5">
      {error && (
        <p className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20">
          {error}
        </p>
      )}
      <div>
        <label className="block text-sm/6 font-medium text-gray-900 dark:text-white">
          Email
        </label>
        <input
          className="input mt-1.5"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
        />
      </div>
      <div>
        <label className="block text-sm/6 font-medium text-gray-900 dark:text-white">
          Password
        </label>
        <input
          className="input mt-1.5"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
        />
      </div>
      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
      >
        {loading ? "Signing in…" : "Sign in"}
      </button>
    </form>
  );
}

export default function LoginPage() {
  return (
    <AuthShell
      title="Sign in to your account"
      subtitle={
        <>
          Not a member?{" "}
          <Link
            href="/register"
            className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Create an account
          </Link>
        </>
      }
    >
      <div>
        <Suspense>
          <LoginForm />
        </Suspense>
        <GoogleButton />
      </div>
    </AuthShell>
  );
}
