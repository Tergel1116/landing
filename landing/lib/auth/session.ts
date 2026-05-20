import { cookies } from "next/headers";
import { jwtVerify, SignJWT } from "jose";
import type { AdminRole } from "@/lib/cms/types";

export const ADMIN_SESSION_COOKIE = "nam_admin_session";

export type AdminSession = {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
};

function secretKey() {
  const secret = process.env.AUTH_SECRET || "development-only-change-this-secret";
  return new TextEncoder().encode(secret);
}

export async function createAdminToken(session: AdminSession) {
  return new SignJWT({
    email: session.email,
    name: session.name,
    role: session.role,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(session.id)
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(secretKey());
}

export async function setAdminSession(session: AdminSession) {
  const token = await createAdminToken(session);
  const store = await cookies();

  store.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function clearAdminSession() {
  const store = await cookies();
  store.delete(ADMIN_SESSION_COOKIE);
}

export async function getAdminSession(): Promise<AdminSession | null> {
  const store = await cookies();
  const token = store.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) {
    return null;
  }

  try {
    const verified = await jwtVerify(token, secretKey());
    const payload = verified.payload;
    if (
      typeof payload.sub !== "string" ||
      typeof payload.email !== "string" ||
      typeof payload.name !== "string" ||
      (payload.role !== "owner" && payload.role !== "editor")
    ) {
      return null;
    }

    return {
      id: payload.sub,
      email: payload.email,
      name: payload.name,
      role: payload.role,
    };
  } catch {
    return null;
  }
}

export async function ensureAdmin(roles: AdminRole[] = ["owner", "editor"]) {
  const session = await getAdminSession();
  if (!session || !roles.includes(session.role)) {
    throw new Error("Unauthorized");
  }
  return session;
}
