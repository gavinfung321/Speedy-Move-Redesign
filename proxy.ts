import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const oldHouseholdTrash = "/zh/\u5bb6\u5c45\u5783\u573e";
const newHouseholdTrash = "/zh/\u5bb6\u5c45\u5783\u573e\u8655\u7406/";
const chineseHome = "/zh/\u9996\u9801/";

function decodedPath(pathname: string) {
  try {
    return decodeURIComponent(pathname);
  } catch {
    return pathname;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const path = decodedPath(pathname).replace(/\/+$/, "") || "/";
  if (path === "/zh") {
    const url = request.nextUrl.clone();
    url.pathname = chineseHome;
    return NextResponse.redirect(url, 301);
  }
  if (path === oldHouseholdTrash) {
    const url = request.nextUrl.clone();
    url.pathname = newHouseholdTrash;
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
