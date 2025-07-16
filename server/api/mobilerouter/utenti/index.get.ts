import { defineEventHandler } from "h3";
import {getTenantDatabaseConnection} from "~/server/utils/db";
import { requireSuperAdmin } from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await requireSuperAdmin(event)
  const username = user.username
  const categoria = user.categoria

  try {
    const client = await getTenantDatabaseConnection(event)
    const result = await client.query(
      `SELECT username, nome, cognome, email, ultimoaccesso, passworderrate FROM utenteamministrativo ORDER BY username;`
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
