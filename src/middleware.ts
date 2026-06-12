// import { NextResponse } from 'next/server';
// import { getToken } from 'next-auth/jwt';
// import type { NextRequest } from 'next/server';

// export async function middleware(req: NextRequest) {
//   const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
//   const { pathname } = req.nextUrl;

//   // Proteksi khusus untuk /settings
//   const protectedPaths = ["/settings", "/dashboard", "/profile", "/certificate"];
//   const protectedSubPaths = ["/course-details"];

//   const isProtected = protectedPaths.some((path) => pathname === path);
//   const isProtectedSubPath = protectedSubPaths.some(
//     (path) => pathname.startsWith(`${path}/`) // subroutes only
//   );

//   if (isProtected || isProtectedSubPath) {
//     if (!token) {
//       return NextResponse.redirect(new URL("/", req.url));
//     }
//   }



//   // Proteksi khusus untuk /course-management - hanya admin yang boleh akses
//   if (pathname.startsWith("/course-management")) {
//     // Redirect ke halaman utama jika belum login
//     if (!token) {
//       return NextResponse.redirect(new URL("/", req.url));
//     }

//     // Cek apakah user memiliki role admin
//     if (token.role !== "ADMIN") {
//       // Redirect ke halaman utama atau halaman unauthorized
//       return NextResponse.redirect(new URL("/", req.url));
//     }
//   }

//   return NextResponse.next();
// }

// // Middleware akan berlaku untuk /settings dan /course-management routes
// export const config = {
//   matcher: ["/settings", "/course-management/:path*"],
// };

import { NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import type { NextRequest } from 'next/server';

export async function middleware(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  const { pathname } = req.nextUrl;

  // List of protected routes
  const protectedPaths = ["/settings", "/dashboard", "/profile", "/certificate", "/my-course"];
  const protectedSubPaths = ["/course-details"];

  const isProtected = protectedPaths.includes(pathname);
  const isProtectedSubPath = protectedSubPaths.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  if (isProtected || isProtectedSubPath) {
    if (!token) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // Restrict /course-management to ADMIN only
  if (pathname.startsWith("/course-management")) {
    if (!token) {
      return NextResponse.redirect(new URL("/", req.url));
    }

    if (token.role !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}

// Apply middleware to all relevant routes
export const config = {
  matcher: [
    "/settings",
    "/dashboard",
    "/profile",
    "/certificate",
    "/course-details/:path*",
    "/my-course/:path*",
    "/course-management/:path*",
  ],
};
