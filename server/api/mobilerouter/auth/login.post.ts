import { defineEventHandler, readBody, setCookie } from "h3";
import pool from "@/server/utils/dbMR";
import bcrypt from "bcryptjs";
import crypto from 'crypto'

const MAX_TENTATIVI = 5;

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { user: username, pass: password } = body;

  if (!username || !password) {
    return createError({
      statusCode: 400,
      statusMessage: "Username e password richiesti",
    });
  }

  try {
    const result = await pool.query(
      "SELECT username, passwordmd5, passworderrate, valido FROM utenteamministrativo WHERE username = $1",
      [username]
    );

    if (result.rows.length === 0) {
      return { success: false, message: "Utente non trovato a DB" };
    }

    const utente = result.rows[0];

    // Se utente non è valido
    if (!utente.valido) {
      return { success: false, message: "Utente disabilitato" };
    }

    // Se troppi tentativi falliti
    if (utente.passworderrate >= MAX_TENTATIVI) {
      return { success: false, message: "Troppi tentativi falliti. E' necessario procedere con il reset della password.", tentativiSuperati: true };
    }

    const passwordMd5 = crypto.createHash('md5').update(password).digest('hex');
    // console.log("hash md5 calcolato:", passwordMd5)
    // console.log("hash salvato nel db:", utente.passwordmd5)

    const match = passwordMd5 === utente.passwordmd5;
    // console.log("match:", match)

    if (!match) {
      await pool.query(
        "UPDATE utenteamministrativo SET passworderrate = passworderrate + 1 WHERE username = $1",
        [username]
      );
      return { success: false, message: "Credenziali non valide" };
    }

    // Login OK, resetta tentativi errati
    await pool.query(
      "UPDATE utenteamministrativo SET passworderrate = 0, ultimoaccesso = NOW() WHERE username = $1",
      [username]
    );

    // Salva utente nel cookie (HTTP only, accessibile solo da backend)
    setCookie(
      event,
      "mrUser",
      JSON.stringify({
        username: utente.username,
      }),
      {
        httpOnly: true,
        path: "/",
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        maxAge: 60 // 1 minuti, test
      }
    );

    return {
      success: true,
      username: utente.username,
    };
  } catch (err) {
    console.error("Errore login:", err);
    return createError({
      statusCode: 500,
      statusMessage: "Errore server login",
    });
  }
});
