
import { NextRequest, NextResponse } from "next/server";
import { verifySession, SESSION_COOKIE } from "@/lib/auth";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get(SESSION_COOKIE)?.value;

  const session = token ? await verifySession(token) : null;

  // Redirect authenticated administrators away from login.
  if (pathname === "/login" && session) {
    return NextResponse.redirect(new URL("/", request.url));
  }

  // Allow the login page and authentication endpoints.
  if (
    pathname === "/login" ||
    pathname.startsWith("/api/auth/")
  ) {
    return NextResponse.next();
  }

  // Allow only the dedicated simulator ingestion endpoint
  // to perform its own Bearer-token authentication.
  if (pathname === "/api/simulator/events") {
    return NextResponse.next();
  }

  // Reject unauthenticated API requests.
  if (pathname.startsWith("/api/") && !session) {
    return NextResponse.json(
      { success: false, message: "Unauthorized. Please log in." },
      { status: 401 }
    );
  }

  // Redirect unauthenticated page visitors to login.
  if (!session) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
  ],
};
