
import { NextRequest, NextResponse } from "next/server";
import {
  verifySession,
  SESSION_COOKIE,
} from "@/lib/auth";

function sessionResponse(
  body: Record<string, unknown>,
  status = 200
) {
  return NextResponse.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get(SESSION_COOKIE)?.value;

    if (!token) {
      return sessionResponse(
        { authenticated: false },
        401
      );
    }

    const session = await verifySession(token);

    if (!session) {
      const response = sessionResponse(
        { authenticated: false },
        401
      );

      response.cookies.set({
        name: SESSION_COOKIE,
        value: "",
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        path: "/",
        maxAge: 0,
      });

      return response;
    }

    return sessionResponse({
      authenticated: true,
      username: session.username,
    });
  } catch (error) {
    console.error("Session verification error:", error);

    return sessionResponse(
      { authenticated: false },
      500
    );
  }
}
