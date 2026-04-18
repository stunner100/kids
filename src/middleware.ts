import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { getToken } from "next-auth/jwt";

const protectedPrefixes = ["/dashboard", "/projects"];

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const shouldProtect = protectedPrefixes.some((p) => pathname.startsWith(p));
  if (!shouldProtect) return NextResponse.next();

  const token = await getToken({ req });
  if (token) return NextResponse.next();

  const url = req.nextUrl.clone();
  url.pathname = "/login";
  url.searchParams.set("from", pathname);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/dashboard/:path*", "/projects/:path*"],
};
