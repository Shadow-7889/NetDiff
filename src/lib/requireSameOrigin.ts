
import { NextRequest, NextResponse } from "next/server";

export function requireSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");

  if (!origin) {
    return NextResponse.json(
      {
        success: false,
        message: "Request origin is missing or invalid.",
      },
      { status: 403 }
    );
  }

  try {
    const requestOrigin = request.nextUrl.origin;
    const suppliedOrigin = new URL(origin).origin;

    if (suppliedOrigin !== requestOrigin) {
      return NextResponse.json(
        {
          success: false,
          message: "Cross-origin requests are not allowed.",
        },
        { status: 403 }
      );
    }

    return null;
  } catch {
    return NextResponse.json(
      {
        success: false,
        message: "Invalid request origin.",
      },
      { status: 403 }
    );
  }
}
