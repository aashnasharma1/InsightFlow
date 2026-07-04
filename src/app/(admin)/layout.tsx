import Link from "next/link";

/**
 * Shared shell for the admin surface (dashboard, login, and any future admin
 * pages). Route groups `(admin)` / `(public)` don't affect URLs — they exist so
 * the admin section can carry its own layout without wrapping the public form.
 */
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-full">
      <header className="border-b">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3">
          <Link href="/dashboard" className="font-semibold">
            Feedback Admin
          </Link>
          <nav className="text-sm text-gray-500">
            <Link href="/" className="hover:text-gray-900">
              ← Public site
            </Link>
          </nav>
        </div>
      </header>
      {children}
    </div>
  );
}
