// File: src/app/api/auth/[...nextauth]/route.ts
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth"; // ✅ gunakan alias '@/lib/auth' sesuai path

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };
