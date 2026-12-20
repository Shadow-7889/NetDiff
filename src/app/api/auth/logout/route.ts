
import { NextRequest, NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/auth";
import { requireSameOrigin } from "@/lib/requireSameOrigin";

export async function POST(request: NextRequest) {
  const originError = requireSameOrigin(request);

  if (originError) {
    originError.headers.set("Cache-Control", "no-store");
    return originError;
  }

  const response = NextResponse.json(
    {
      success: true,
      message: "Logged out successfully.",
    },
    {
      headers: {
        "Cache-Control": "no-store",
      },
    }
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
