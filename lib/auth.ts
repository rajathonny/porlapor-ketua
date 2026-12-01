import "server-only";
import { createHash, createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getAdminCredentials } from "./env";

export const SESSION_COOKIE_NAME = "laporku_session";
const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

interface SessionPayload {
  role: "admin";
  exp: number;
}

function sha256Buffer(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

function signToken(payloadB64: string, secret: string): string {
  return createHmac("sha256", secret).update(payloadB64).digest("base64url");
}

export function verifyAdminPassword(inputPassword: string): {
  valid: boolean;
  configured: boolean;
} {
  const { password, sessionSecret } = getAdminCredentials();
  if (!password || !sessionSecret) {
    return { valid: false, configured: false };
  }

  const expectedHash = sha256Buffer(password);
  const actualHash = sha256Buffer(inputPassword);
  return {
    valid: timingSafeEqual(expectedHash, actualHash),
    configured: true,
  };
}

export async function setAdminSession(): Promise<void> {
  const { sessionSecret } = getAdminCredentials();
  if (!sessionSecret) {
    throw new Error("SESSION_SECRET belum dikonfigurasi di server.");
  }

  const payload: SessionPayload = {
    role: "admin",
    exp: Date.now() + SESSION_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const signature = signToken(payloadB64, sessionSecret);
  const token = `${payloadB64}.${signature}`;

  const store = await cookies();
  store.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(SESSION_COOKIE_NAME);
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const { sessionSecret } = getAdminCredentials();
  if (!sessionSecret) {
    return false;
  }

  const store = await cookies();
  const token = store.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return false;
  }

  const parts = token.split(".");
  if (parts.length !== 2) {
    return false;
  }

  const [payloadB64, signature] = parts;
  if (!payloadB64 || !signature) {
    return false;
  }

  const expectedSig = signToken(payloadB64, sessionSecret);
  const sigBuf = Buffer.from(signature, "utf8");
  const expectedBuf = Buffer.from(expectedSig, "utf8");
  if (sigBuf.length !== expectedBuf.length) {
    return false;
  }
  if (!timingSafeEqual(sigBuf, expectedBuf)) {
    return false;
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(payloadB64, "base64url").toString("utf8")
    ) as SessionPayload;
    return decoded.role === "admin" && typeof decoded.exp === "number" && decoded.exp > Date.now();
  } catch {
    return false;
  }
}

export async function requireAdminPage(): Promise<void> {
  const authenticated = await isAdminAuthenticated();
  if (!authenticated) {
    redirect("/login");
  }
}
