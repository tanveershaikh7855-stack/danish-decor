import { NextResponse, type NextRequest } from "next/server";

/**
 * Optimistic auth guard. Real session verification happens in
 * app/admin/layout.tsx — this only redirects based on the presence
 * of a Supabase auth cookie to avoid rendering the admin shell.
 */
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const isAdminArea = path === "/admin" || path.startsWith("/admin/");
  if (!isAdminArea) return NextResponse.next();

  const isLoginPage = path.startsWith("/admin/login");

  const hasAuthCookie = request.cookies
    .getAll()
    .some((cookie) => /^sb-.+-auth-token$/.test(cookie.name));

  if (!isLoginPage && !hasAuthCookie) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};