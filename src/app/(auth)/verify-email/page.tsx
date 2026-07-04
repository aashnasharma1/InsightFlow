import Link from "next/link";
import { redirect } from "next/navigation";

import { auth } from "@/lib/auth";
import { isEmailVerified } from "@/lib/services/otp.service";
import { AuthShell } from "@/components/auth/AuthShell";
import { VerifyEmailForm } from "./VerifyEmailForm";

/**
 * Email verification (route: /verify-email). Server-gated: requires a session,
 * bounces already-verified users to /feedback and the env-admin to /dashboard.
 */
export default async function VerifyEmailPage() {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.id === "admin") redirect("/dashboard");
  if (await isEmailVerified(session.user.id)) redirect("/feedback");

  return (
    <AuthShell
      title="Verify your email"
      subtitle={
        <>
          We sent a 6-digit code to{" "}
          <span className="font-semibold text-gray-900 dark:text-white">
            {session.user.email}
          </span>
          . Wrong account?{" "}
          <Link
            href="/login"
            className="font-semibold text-indigo-600 hover:text-indigo-500 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            Sign in again
          </Link>
        </>
      }
    >
      <VerifyEmailForm />
    </AuthShell>
  );
}
