import { defineEventHandler, readBody, setCookie } from "h3";
import pool from "@/server/utils/db";
import bcrypt from "bcryptjs";

const MAX_TENTATIVI = 5;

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
      return { success: false, message: "Credenziali non valide" };
    }

    const utente = result.rows[0];

    // Se utente non è valido
    if (!utente.valido) {
      return { success: false, message: "Utente disabilitato" };
    }

    // Se troppi tentativi falliti
    if (utente.passworderrate >= 5) {
      return { success: false, message: "Troppi tentativi falliti. Contatta l'amministratore." };
    }

    if (utente.passworderrate >= MAX_TENTATIVI) {
      return {
        success: false,
        message: "Utente temporaneamente bloccato per troppi tentativi falliti.",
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

    // Login OK, resetta tentativi errati
    await pool.query(
      "UPDATE utente SET passworderrate = 0, ultimoaccesso = NOW() WHERE username = $1",
      [username]
    );

    // Salva utente nel cookie (HTTP only, accessibile solo da backend)
    setCookie(
      event,
      "user",
      JSON.stringify({
        username: utente.username,
        categoria: utente.categoria,
      }),
      {
        httpOnly: true,
        path: "/",
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
      }
    );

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
