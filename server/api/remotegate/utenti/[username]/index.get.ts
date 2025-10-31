// server/api/utenti/[username].get.ts
import { defineEventHandler, getRouterParam } from "h3";
import { getTenantDatabaseConnection } from "@/server/utils/db";
import { requireUser } from '@/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireUser(event)
  const username = getRouterParam(event, "username");

  if (!username) {
    throw createError({ statusCode: 400, statusMessage: "Username mancante" });
  }

  const client = await getTenantDatabaseConnection(event)

  try {
    const { rows } = await client.query(
      `SELECT u.username, u.cognome, u.nome, u.email, u.categoria, u.usernameresponsabile, u.valido, u.societa, ur.email as emailresponsabile
      FROM utente u LEFT JOIN utente ur ON u.usernameresponsabile = ur.username
      WHERE u.username = $1`,
      [username]
    );
    if (rows.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: "Utente non trovato",
      });
    }
    return rows[0];
  } catch (err) {
    console.error("Errore recupero utente:", err);
    throw createError({
      statusCode: 500,
      statusMessage: "Errore durante la lettura dal database",
    });
  } finally { client.release() }
});
