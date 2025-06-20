import { defineEventHandler } from "h3";
import pool from "@/server/utils/db";
import { requireSuperAdmin } from "@/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await requireSuperAdmin(event)

  try {
    const client = await pool.connect();
    const result = await client.query(
      `SELECT username, usernameresponsabile, cognome, nome, email, categoria, ultimoaccesso, passworderrate, valido, societa FROM remotegate_it.utente ORDER BY username`
    );
    client.release();

    return result.rows;
  } catch (err) {
    console.error("Errore caricamento utenti:", err);
    throw createError({
      statusCode: 500,
      statusMessage: "Errore durante il caricamento degli utenti.",
    });
  }
});
