import { NextResponse, type NextRequest } from "next/server";

// Runs before every route: refreshes the Supabase session cookie
// and redirects unauthenticated users to /login.
// TODO: implement session refresh and redirects.
export function proxy(request: NextRequest) {
  void request;
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
