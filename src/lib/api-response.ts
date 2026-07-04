import { NextResponse } from "next/server";

/**
 * Consistent API envelope so every route returns the same shape:
 *   { success: true, data }              on success
 *   { success: false, message, errors? } on failure
 */
export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ success: true, data }, init);
}

export function fail(
  message: string,
  status = 400,
  errors?: unknown,
) {
  return NextResponse.json(
    { success: false, message, ...(errors ? { errors } : {}) },
    { status },
  );
}
