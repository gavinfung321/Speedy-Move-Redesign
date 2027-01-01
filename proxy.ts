import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

import aliases from "./content/wordpress-redirects.json";

// Also match equivalent percent encodings that bypass the exact config rules.
const permanentRedirects = new Map(Object.entries(aliases));

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  let path: string;
  try {
    path = decodeURIComponent(pathname).replace(/\/+$/, "") || "/";
  } catch {
    return new NextResponse("Malformed URL", { status: 400 });
  }
  if (path === "/tire-recycling" || path === "/zh/棄置車胎") {
    return new NextResponse(path.startsWith("/zh/") ? "此服務已停止。" : "This service has been discontinued.", { status: 410 });
  }
  const destination = permanentRedirects.get(path);
  if (destination) {
    const url = new URL(destination, request.url);
    url.search = request.nextUrl.search;
    return NextResponse.redirect(url, 301);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
