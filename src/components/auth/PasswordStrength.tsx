"use client";

/**
 * Live password strength meter: red (weak) / yellow (medium) / green (strong).
 * Heuristic score over length + character classes; the register schema enforces
 * the hard minimums — this is guidance, not the gate.
 */
function score(pw: string): number {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[a-z]/.test(pw)) s++;
  if (/[A-Z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}

export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;

  const s = score(password);
  const level =
    s <= 3
      ? { label: "Weak password", bar: "bg-red-500", text: "text-red-600 dark:text-red-400", width: "w-1/3" }
      : s <= 4
        ? { label: "Medium password", bar: "bg-yellow-500", text: "text-yellow-600 dark:text-yellow-400", width: "w-2/3" }
        : { label: "Strong password", bar: "bg-green-500", text: "text-green-600 dark:text-green-400", width: "w-full" };

  return (
    <div className="mt-2" aria-live="polite">
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-white/10">
        <div className={`h-full rounded-full transition-all ${level.bar} ${level.width}`} />
      </div>
      <p className={`mt-1 text-xs font-medium ${level.text}`}>{level.label}</p>
    </div>
  );
}
