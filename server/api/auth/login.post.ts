import { defineEventHandler, readBody, setCookie } from "h3";
import pool from "@/server/utils/db";
import bcrypt from "bcryptjs";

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
      "SELECT username, password, categoria FROM utente WHERE username = $1 AND valido = true",
      [username]
    );

    if (result.rows.length === 0) {
      return { success: false, message: "Credenziali non valide" };
    }

    const utente = result.rows[0];
    const match = await bcrypt.compare(password, utente.password);

    if (!match) {
      return { success: false, message: "Credenziali non valide" };
    }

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
