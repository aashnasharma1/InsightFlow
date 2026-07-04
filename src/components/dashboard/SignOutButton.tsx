"use client";

import { signOut } from "next-auth/react";

/** Signs the admin out and returns to the login page. */
export function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50"
    >
      Sign out
    </button>
  );
}
