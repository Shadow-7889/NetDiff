
import { SignJWT, jwtVerify } from "jose";

const SESSION_DURATION = 8 * 60 * 60;

function getSessionKey() {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET is missing or invalid.");
  }

  return new TextEncoder().encode(secret);
}

export async function createSession(username: string) {
  return await new SignJWT({ username })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_DURATION}s`)
    .sign(getSessionKey());
}

export async function verifySession(token: string) {
  try {
    const { payload } = await jwtVerify(token, getSessionKey(), {
      algorithms: ["HS256"],
    });

    if (
      typeof payload.username !== "string" ||
      payload.username !== process.env.ADMIN_USERNAME
    ) {
      return null;
    }

    return payload;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = "netdiff_session";
export const SESSION_MAX_AGE = SESSION_DURATION;
