import { handlers } from "@/lib/auth";

// NextAuth catch-all — no custom auth routes needed beyond this.
export const { GET, POST } = handlers;
