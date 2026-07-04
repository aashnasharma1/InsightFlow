import { z } from "zod";

/** Shared registration validation — client form + POST /api/auth/register. */
export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(120),
  email: z.string().trim().email("Please enter a valid email"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(100)
    .regex(/[a-z]/, "Must include a lowercase letter")
    .regex(/[A-Z]/, "Must include an uppercase letter")
    .regex(/[^A-Za-z0-9]/, "Must include a special character"),
});

export type RegisterInput = z.infer<typeof registerSchema>;
