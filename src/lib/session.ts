// Работает и в Edge (middleware), и в Node.js
import { SignJWT, jwtVerify } from "jose";

export const SESSION_COOKIE = "ala_admin_session";
export const SESSION_TTL_SECONDS = 60 * 60 * 8;

function key() {
  const secret = process.env.AUTH_SECRET;
  if (!secret || secret.length < 32) throw new Error("AUTH_SECRET не задан или короче 32 символов");
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(adminId: number, email: string) {
  return new SignJWT({ email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(adminId))
    .setIssuedAt()
    .setExpirationTime(`${SESSION_TTL_SECONDS}s`)
    .sign(key());
}

export async function verifySessionToken(token?: string) {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key(), { algorithms: ["HS256"] });
    return { adminId: Number(payload.sub), email: String(payload.email) };
  } catch {
    return null;
  }
}
