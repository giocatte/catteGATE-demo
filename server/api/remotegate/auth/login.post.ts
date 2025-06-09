import { defineEventHandler, readBody, setCookie, getHeader } from "h3";
import pool from "@/server/utils/db";
import poolMR from "@/server/utils/dbMR";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto"; // genera un sessionId
import { signUser } from "@/server/utils/jwt";

const MAX_TENTATIVI = 5;
const config = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { username, password } = body;

  if (!username || !password) {
    return createError({
      statusCode: 400,
      statusMessage: "Username e password richiesti",
    });
  }

  try {
    const result = await pool.query(
      "SELECT username, password, categoria, passworderrate, valido FROM utente WHERE username = $1",
      [username]
    );

    if (result.rows.length === 0) {
      return { success: false, message: "Utente non trovato a DB" };
    }

    const utente = result.rows[0];

    if (!utente.valido) {
      return { success: false, message: "Utente disabilitato" };
    }

    if (utente.passworderrate >= MAX_TENTATIVI) {
      return {
        success: false,
        message:
          "Troppi tentativi falliti. E' necessario procedere con il reset della password.",
        tentativiSuperati: true,
      };
    }

    const match = await bcrypt.compare(password, utente.password);

    if (!match) {
      await pool.query(
        "UPDATE utente SET passworderrate = passworderrate + 1 WHERE username = $1",
        [username]
      );
      return { success: false, message: "Credenziali non valide" };
    }

    // Login OK
    await pool.query(
      "UPDATE utente SET passworderrate = 0, ultimoaccesso = NOW() WHERE username = $1",
      [username]
    );

    const ip = getHeader(event, "x-forwarded-for") || "[R] " + event.node.req.socket.remoteAddress;
    const userAgent = getHeader(event, "user-agent") || "unknown";
    const sessionId = randomUUID(); // simula HttpSession.getId()

    // Inserisci nella tabella sessione
    await poolMR.query(
      `INSERT INTO remotegate_it.sessione (
    cookieid, username, urlimpianto, scadenza, loginstringbase64, jsessionid
  ) VALUES ($1, $2, $3, NOW() + INTERVAL '1 hour', '', '')`,
      [sessionId, utente.username, ''] // o un urlimpianto valido se lo hai
    );


    // Setta session cookie (oltre a quello "user")
    setCookie(event, "sessionid", sessionId, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      maxAge: 60 * 60,
    });

    const token = signUser({
      id: sessionId,
      username: utente.username,
      categoria: utente.categoria,
    }, config.JWT_SECRET);

    setCookie(event, "user", token, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: config.NODE_ENV === "production",
      maxAge: 60 * 60,
    });

    return {
      success: true,
      username: utente.username,
      categoria: utente.categoria,
    };
  } catch (err) {
    console.error("Errore login:", err);
    return createError({
      statusCode: 500,
      statusMessage: "Errore server login",
    });
  }
});
