// server/api/utenti/[username].put.ts
import { defineEventHandler, getRouterParam, readBody } from "h3";
import { getTenantDatabaseConnection } from "@/server/utils/db";
import { requireUser, requireSuperAdmin } from '@/server/utils/auth'

export default defineEventHandler(async (event) => {
  const userInSession = await requireUser(event)
  const body = await readBody(event);

  if (!body) {
    throw createError({ statusCode: 400, statusMessage: "Dati mancanti" });
  }
  var superAdmin = false
  if (body.username !== userInSession.username) {
    await requireSuperAdmin(event)
    superAdmin = true
  }

  const client = await getTenantDatabaseConnection(event)

  try {
    let query;
    if (superAdmin) {
      query = `
      UPDATE utente
      SET password = public.crypt($1, public.gen_salt('bf')), passwordErrate = 0
      WHERE username = $2
    `;
    }
    else {
      query = `
      UPDATE utente
      SET password = public.crypt($1, public.gen_salt('bf')), passwordErrate = 0
      WHERE username = $2 AND public.crypt($3, password) = password
    `;
    }

    let values = superAdmin ? [body.nuovaPassword, body.username] : [body.nuovaPassword, body.username, body.vecchiaPassword,
    ]

    const queryRes = await client.query(query, values);

    // logger.info(queryRes)

    if (queryRes.rowCount === 1) return { success: true, message: "Password cambiata" };
    else if (queryRes.rowCount === 0) {
      return createError({
        statusCode: 400,
        statusMessage: `Dati inseriti non corretti - verificare la vecchia password`,
      });
    }
  } catch (err) {
    console.error("Errore cambio password:", err);
    throw createError({
      statusCode: 500,
      statusMessage: `Errore durante l'aggiornamento nel database: ${err}`,
    });
  } finally { client.release() }
});
