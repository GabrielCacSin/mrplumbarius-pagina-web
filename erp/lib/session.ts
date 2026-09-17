import { cookies } from "next/headers";
import { signSessionToken, verifySessionToken, type SessionPayload } from "./auth";
import { prisma } from "./db";

const SESSION_COOKIE = "session";
const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 días

export async function createSession(payload: SessionPayload): Promise<void> {
  const token = await signSessionToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
}

// Verifica la firma del JWT y además confirma contra la base de datos que el
// usuario sigue activo, para que desactivar a un empleado desde el backoffice
// le corte el acceso al momento, en vez de esperar hasta 7 días a que caduque
// el token.
export async function getCurrentUser(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (!token) {
    return null;
  }

  let payload: SessionPayload;
  try {
    payload = await verifySessionToken(token);
  } catch {
    return null;
  }

  const user = await prisma.user.findUnique({ where: { id: payload.userId } });
  if (!user || !user.activo) {
    return null;
  }

  return payload;
}

export async function clearSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
}
