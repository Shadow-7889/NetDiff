
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import connectDB from "@/lib/mongodb";
import {
  createSession,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/auth";
import { requireSameOrigin } from "@/lib/requireSameOrigin";
import {
  checkLoginRateLimit,
  recordFailedLoginAttempt,
  clearLoginRateLimit,
} from "@/lib/loginRateLimit";

export const runtime = "nodejs";

function authResponse(
  body: Record<string, unknown>,
  status = 200,
  headers?: HeadersInit
) {
  const response = NextResponse.json(body, {
    status,
    headers,
  });

  response.headers.set("Cache-Control", "no-store");

  return response;
}

export async function POST(request: NextRequest) {
  const originError = requireSameOrigin(request);

  if (originError) {
    originError.headers.set("Cache-Control", "no-store");
    return originError;
  }

  try {
    const body = await request.json();
    const { username, password } = body;

    if (
      typeof username !== "string" ||
      typeof password !== "string" ||
      username.length > 100 ||
      password.length > 200
    ) {
      return authResponse(
        { success: false, message: "Invalid credentials." },
        401
      );
    }

    await connectDB();

    const rateLimit = await checkLoginRateLimit(request);

    if (!rateLimit.allowed) {
      return authResponse(
        {
          success: false,
          message: "Too many failed login attempts. Try again later.",
        },
        429,
        {
          "Retry-After": String(rateLimit.retryAfterSeconds),
        }
      );
    }

    const adminUsername = process.env.ADMIN_USERNAME;
    const encodedHash = process.env.ADMIN_PASSWORD_HASH_B64;

    if (!adminUsername || !encodedHash) {
      console.error("Administrator authentication is not configured.");

      return authResponse(
        { success: false, message: "Authentication is not configured." },
        500
      );
    }

    const passwordHash = Buffer.from(
      encodedHash,
      "base64"
    ).toString("utf8");

    if (!/^\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}$/.test(passwordHash)) {
      console.error("Administrator password hash is invalid.");

      return authResponse(
        { success: false, message: "Authentication configuration error." },
        500
      );
    }

    const usernameValid = username === adminUsername;
    const passwordValid = await bcrypt.compare(password, passwordHash);

    if (!usernameValid || !passwordValid) {
      const attempt = await recordFailedLoginAttempt(request);

      if (attempt.blocked) {
        return authResponse(
          {
            success: false,
            message: "Too many failed login attempts. Try again later.",
          },
          429,
          { "Retry-After": "900" }
        );
      }

      return authResponse(
        { success: false, message: "Invalid credentials." },
        401
      );
    }

    const token = await createSession(adminUsername);

    await clearLoginRateLimit(request);

    const response = authResponse({
      success: true,
      message: "Login successful.",
    });

    response.cookies.set({
      name: SESSION_COOKIE,
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "strict",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });

    return response;
  } catch (error) {
    console.error("Login API error:", error);

    return authResponse(
      { success: false, message: "Unable to process login." },
      500
    );
  }
}
