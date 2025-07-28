import { defineEventHandler } from "h3";
import { getTenantDatabaseConnection } from "@/server/utils/db";
import { requireSuperAdmin } from "@/server/utils/auth";

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const client = await getTenantDatabaseConnection(event)
  try {
    const result = await client.query(
      `SELECT username, usernameresponsabile, cognome, nome, email, categoria, ultimoaccesso, passworderrate, valido, societa FROM utente ORDER BY username`
    );

    return result.rows;
  } catch (err) {
    console.error("Errore caricamento utenti:", err);
    throw createError({
      statusCode: 500,
      statusMessage: "Errore durante il caricamento degli utenti.",
    });
  } finally {
    client.release();
  }
});
