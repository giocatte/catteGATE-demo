// server/api/utenti/[username].put.ts
import { defineEventHandler, getRouterParam, readBody } from "h3";
import { getTenantDatabaseConnection } from "@/server/utils/db";
import { requireSuperAdmin } from '@/server/utils/auth'

export default defineEventHandler(async (event) => {
  const username = getRouterParam(event, "username");
  const body = await readBody(event);

  if (!body.cambioPassword) await requireAdmin(event)

  if (!username || !body) {
    throw createError({ statusCode: 400, statusMessage: "Dati mancanti" });
  }
  const client = await getTenantDatabaseConnection(event)

  try {
    const query = `
      UPDATE utente
      SET nome = $1,
          cognome = $2,
          email = $3,
          categoria = $4,
          societa = $5,
          valido = $6,
          password = COALESCE($7, password),
          username = $8
      WHERE username = $9
    `;

    await client.query(query, [
      body.nome,
      body.cognome,
      body.email,
      body.categoria,
      body.societa,
      body.valido,
      body.nuovaPassword || null, // opzionale: viene aggiornata solo se presente
      body.username,
      username
    ]);

    return { success: true, message: "Utente aggiornato" };
  } catch (err) {
    console.error("Errore aggiornamento utente:", err);
    throw createError({
      statusCode: 500,
      statusMessage: `Errore durante l'aggiornamento nel database: ${err}`,
    });
  } finally { client.release() }
});
