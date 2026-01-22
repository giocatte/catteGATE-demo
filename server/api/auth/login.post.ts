// server/api/auth/login.post.ts
import { defineEventHandler, readBody, setCookie, getHeader } from "h3";
import { getTenantDatabaseConnection } from "@/server/utils/db";
import { randomUUID } from "crypto";
import { signUser } from "@/server/utils/jwt";
import { demoUsers } from '~/server/utils/demoUsers';

const config = useRuntimeConfig();

function pickClientIp(event: any) {
  const xff = getHeader(event, "x-forwarded-for");
  if (xff) {
    // es. "203.0.113.5, 10.0.0.1"
    const first = xff.split(",")[0].trim();
    return normalizeIp(first);
  }
  const ra = event.node?.req?.socket?.remoteAddress || "";
  // aggiungo il prefisso "[R] " come nel legacy quando NON uso XFF
  return "[R] " + normalizeIp(ra);
}

function normalizeIp(ip: string) {
  if (!ip) return "unknown";
  // IPv6 loopback
  if (ip === "::1") return "127.0.0.1";
  // IPv6-mapped IPv4 (es. ::ffff:127.0.0.1)
  const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/i);
  if (mapped) return mapped[1];
  // rimuovi eventuale ":port" su IPv4 in reverse proxies
  const ipv4Port = ip.match(/^(\d+\.\d+\.\d+\.\d+):\d+$/);
  if (ipv4Port) return ipv4Port[1];
  return ip;
}

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  if (config.public.appMode === 'demo') {
    const user = demoUsers.find(u => u.username === body.username && u.password === body.password)

    if (!user) throw createError({ statusCode: 401 })

    return {
      username: user.username,
      categoria: user.ruolo,
      demo: true
    }
  }

  // accetta sia email che username in un unico campo
  const { email, username, login, password } = body as {
    email?: string; username?: string; login?: string; password?: string;
  };
  const loginId = (login || email || username || "").trim();

  if (!loginId || !password) {
    return createError({
      statusCode: 400,
      statusMessage: "Email/Username e password richiesti",
    });
  }

  const client = await getTenantDatabaseConnection(event);
  try {
    const ip = pickClientIp(event);
    const userAgent = getHeader(event, "user-agent") || "unknown";
    const sessionId = randomUUID();

    // ⚠️ NON loggare mai la password
    // console.info("Login attempt", { loginId, ip, userAgent, sessionId });

    // Chiama la funzione DB (lascia che gestisca tentativi, log, blocchi)
    const res = await client.query<{ userlogin: string | null }>(
      "SELECT * FROM userlogin($1, $2, $3, $4, $5)",
      [loginId, password, ip, userAgent, sessionId]
    );

    const usernameOk = res.rows?.[0]?.userlogin;
    if (!usernameOk) {
      // La funzione ha già loggato l'esito e aggiornato i tentativi
      return { success: false, message: "Credenziali non valide" };
    }

    // Recupero info utente (come faceva aggiornaSessione nel servlet)
    const qUser = await client.query(
      "SELECT username, email, categoria, nome, cognome, livello FROM utente WHERE username = $1",
      [usernameOk]
    );
    if (qUser.rows.length === 0) {
      return { success: false, message: "Utente non trovato" };
    }
    const user = qUser.rows[0];

    // Cookie sessione
    setCookie(event, "sessionid", sessionId, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      maxAge: 3 * 60 * 60,
    });

    // JWT
    const token = signUser(
      {
        id: sessionId,
        username: user.username,
        email: user.email,
        categoria: user.categoria,
        livello: user.livello,
      },
      config.JWT_SECRET
    );

    setCookie(event, "user", token, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      maxAge: 3 * 60 * 60,
    });

    return {
      success: true,
      username: user.username,
      email: user.email,
      categoria: user.categoria,
      nome: user.nome,
      cognome: user.cognome,
      livello: user.livello,
    };
  } catch (err: any) {
    console.error("Errore login:", err);
    return createError({
      statusCode: 500,
      statusMessage: `Errore server login: ${err?.message || err}`,
    });
  } finally {
    client.release();
  }
});
