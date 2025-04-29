import { defineEventHandler, readBody } from "h3";
import pool from "@/server/utils/db";
import bcrypt from "bcryptjs";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);
  const { username, password } = body;

  try {
    const client = await pool.connect();

    const result = await client.query(
      `SELECT username, password, categoria FROM utente WHERE username = $1 AND valido = true`,
      [username]
    );

    client.release();

    if (result.rowCount === 0) {
      return {
        success: false,
        message: "Utente non trovato o non valido",
      };
    }

    const utente = result.rows[0];

    // Verifica la password hashata
    const passwordCorretta = await bcrypt.compare(password, utente.password);

    if (passwordCorretta) {
      return {
        success: true,
        username: utente.username,
        categoria: utente.categoria,
      };
    } else {
      return {
        success: false,
        message: "Password errata",
      };
    }
  } catch (err) {
    console.error("Errore login:", err);
    throw createError({
      statusCode: 500,
      statusMessage: "Errore login",
      message: err instanceof Error ? err.message : "Errore sconosciuto",
    });
  }
});
