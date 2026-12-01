import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/zh/家居垃圾" || pathname === "/zh/家居垃圾/") {
    const url = request.nextUrl.clone();
    url.pathname = "/zh/家居垃圾處理/";
    return NextResponse.redirect(url, 301);
  }

  const requestHeaders = new Headers(request.headers);
  const chinese = pathname === "/zh" || pathname.startsWith("/zh/");
  requestHeaders.set("x-speedy-lang", chinese ? "zh-HK" : "en-HK");
  return NextResponse.next({
    request: { headers: requestHeaders },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};
