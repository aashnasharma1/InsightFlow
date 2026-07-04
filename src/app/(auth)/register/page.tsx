"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlusIcon } from "@heroicons/react/24/outline";

import {
  registerSchema,
  type RegisterInput,
} from "@/lib/validations/auth.schema";

/** Account creation for feedback submitters (route: /register). */
export default function RegisterPage() {
  const router = useRouter();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterInput>({ resolver: zodResolver(registerSchema) });

  async function onSubmit(values: RegisterInput) {
    setServerError(null);

    const res = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(values),
    });

    if (!res.ok) {
      const body = await res.json().catch(() => null);
      setServerError(body?.message ?? "Something went wrong.");
      return;
    }

    // Sign the new user straight in and land them on the feedback form.
    const login = await signIn("credentials", {
      email: values.email,
      password: values.password,
      redirect: false,
    });
    router.push(login?.error ? "/login" : "/feedback");
  }

  return (
    <main className="mx-auto flex w-full max-w-sm flex-col px-4 py-12 sm:py-20">
      <div className="mb-8 text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-indigo-50 dark:bg-indigo-500/10">
          <UserPlusIcon className="size-6 text-indigo-600 dark:text-indigo-400" />
        </span>
        <h1 className="mt-4 text-2xl font-semibold tracking-tight text-gray-900 dark:text-white">
          Create your account
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Sign up to share feedback with the team.
        </p>
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-sm ring-1 ring-gray-900/5 sm:p-8 dark:bg-white/5 dark:ring-white/10">
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          {serverError && (
            <p className="rounded-md bg-red-50 p-3 text-sm text-red-700 ring-1 ring-red-600/10 dark:bg-red-500/10 dark:text-red-400 dark:ring-red-500/20">
              {serverError}
            </p>
          )}

          <div>
            <label className="block text-sm/6 font-medium text-gray-900 dark:text-white">
              Name
            </label>
            <input className="input mt-1.5" type="text" autoComplete="name" {...register("name")} />
            {errors.name && (
              <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm/6 font-medium text-gray-900 dark:text-white">
              Email
            </label>
            <input className="input mt-1.5" type="email" autoComplete="email" {...register("email")} />
            {errors.email && (
              <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label className="block text-sm/6 font-medium text-gray-900 dark:text-white">
              Password
            </label>
            <input
              className="input mt-1.5"
              type="password"
              autoComplete="new-password"
              {...register("password")}
            />
            {errors.password && (
              <p className="mt-1.5 text-sm text-red-600 dark:text-red-400">{errors.password.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs hover:bg-indigo-500 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50 dark:bg-indigo-500 dark:hover:bg-indigo-400"
          >
            {isSubmitting ? "Creating account…" : "Create account"}
          </button>
        </form>
      </div>

      <p className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
        Already have an account?{" "}
        <Link href="/login" className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400">
          Log in
        </Link>
      </p>
    </main>
  );
}
