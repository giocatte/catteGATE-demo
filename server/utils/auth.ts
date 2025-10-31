import { H3Event, createError } from "h3";
import { parse } from "cookie";
import { verifyUser } from "@/server/utils/jwt";
import { useRuntimeConfig } from "#imports"; // solo se fuori da Nuxt context
import { logger } from '@/server/utils/logger'

const config = useRuntimeConfig();
// Recupera l'utente dalla sessione (cookie)
export async function getUserFromPiniaSession(event: H3Event) {
  logger.warn("Richiesta da:", event.node.req.url);
  logger.warn("Cookie:", event.node.req.headers.cookie);

  const cookie = event.node.req.headers.cookie;
  if (!cookie) return null;

  const parsed = parse(cookie);
  if (!parsed["user"]) return null;

  return verifyUser(parsed["user"], config.JWT_SECRET);
}

// Richiede che l'utente sia autenticato
export async function requireUser(event: H3Event) {
  const cookie = getCookie(event, "user");
  if (!cookie) {
    logger.warn("auth.ts: 26")
    throw createError({ statusCode: 401, message: "Non autorizzato" });
  }
  const user = verifyUser(cookie, config.JWT_SECRET);

  if (!user?.username) {
    logger.warn("auth.ts: 32")
    throw createError({ statusCode: 401, message: 'Non autorizzato' });
  }
  return user;
}

// Richiede che l'utente sia Amministratore
export async function requireAdmin(event: H3Event) {
  const user = await requireUser(event);
  if (user.categoria == 'Utente') {
    logger.warn("auth.ts: 42")
    throw createError({ statusCode: 403, message: 'Accesso/Intervento riservato agli Amministratori.' });
  }
  return user;
}
// Richiede che l'utente sia SuperAmministratore
export async function requireSuperAdmin(event: H3Event) {
  const user = await requireUser(event);
  if (user.categoria !== 'SuperAmministratore') {
    logger.warn("auth.ts: 51")
    throw createError({ statusCode: 403, message: 'Accesso/Intervento riservato ai SuperAmministratori.' });
  }
  return user;
}
