import { auth } from "@/auth";
import { NextResponse } from "next/server";

export default auth((req) => {
  const isLoggedIn = !!req.auth;
  const { pathname } = req.nextUrl;

  // 1. Unauthenticated users trying to access protected routes
  const isProtectedRoute = pathname.startsWith("/buyer") || pathname.startsWith("/seller") || pathname.startsWith("/admin") || pathname.startsWith("/dashboard");
  
  if (isProtectedRoute && !isLoggedIn) {
    return NextResponse.redirect(new URL("/login", req.nextUrl));
  }

  // 2. Role-Based Access Control
  if (isLoggedIn) {
    // @ts-ignore - Custom property added to token
    const role = req.auth?.user?.role;

    if (pathname.startsWith("/buyer") && role !== "BUYER") {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }

    if (pathname.startsWith("/seller") && role !== "SELLER") {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }

    if (pathname.startsWith("/admin") && role !== "ADMIN" && role !== "CSO" && role !== "SUPER_ADMIN") {
      return NextResponse.redirect(new URL("/dashboard", req.nextUrl));
    }

    // Generic dashboard redirect based on role
    if (pathname === "/dashboard") {
      if (role === "BUYER") return NextResponse.redirect(new URL("/buyer/dashboard", req.nextUrl));
      if (role === "SELLER") return NextResponse.redirect(new URL("/seller/dashboard", req.nextUrl));
      if (role === "ADMIN" || role === "CSO" || role === "SUPER_ADMIN") {
        return NextResponse.redirect(new URL("/admin/dashboard", req.nextUrl));
      }
    }
  }

  // Let them pass
  return NextResponse.next();
});

// Optionally, don't invoke Middleware on some paths
export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
