import { NextRequest, NextResponse } from "next/server";
// Query strings never create indexable duplicates. Only supported campaign tags remain available to the form.
export function proxy(request: NextRequest) {
  const response = NextResponse.next();
  if (request.nextUrl.search)
    response.headers.set("X-Robots-Tag", "noindex, follow");
  return response;
}
export const config = { matcher: ["/((?!_next|api|favicon.ico|.*\\..*).*)"] };
