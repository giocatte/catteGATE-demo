import { defineEventHandler, getRouterParam } from "h3";
import { getTenantDatabaseConnection } from "~/server/utils/db";
import { requireUser } from "@/server/utils/auth";

export default defineEventHandler(async (event) => {
  const url = getRouterParam(event, "url");
  if (!url) throw createError({ statusCode: 400, statusMessage: 'Url mancante!' })

  const client = await getTenantDatabaseConnection(event)

  // const user = await requireUser(event)

  // if (user.categoria === Categoria.Utente) {
  //   const isAssociated = await client.query(`
  //       SELECT COUNT(*)>0 as impiantoassociato
  //       FROM remotegate_it.tbr_utente_impianto
  //       WHERE username = $1 AND urlimpianto = $2`,
  //     [user.username, url])
  //   console.log("isAssociated:", Object(isAssociated.rows[0]).impiantoassociato)
  //   const associato = Boolean(Object(isAssociated.rows[0]).impiantoassociato)
  //   if (!associato) throw createError({ statusCode: 401, statusMessage: 'Non sei autorizzato a visitare questa pagina.' })
  // }

  try {
    const result = await client.query(
      `SELECT
        url,
        nome,
        idmobilerouter,
        loginuser,
        percorsoiniziale,
        scheme,
        tipoimpianto,
        commessa,
        cliente,
        stato,
        scadenzaimpianto
      FROM impianto
      WHERE url = $1`,
      [url]
    );

    if (result.rows.length === 0) {
      throw createError({
        statusCode: 404,
        statusMessage: "Impianto non trovato",
      });
    }

    return result.rows[0];
  } catch (err) {
    console.error("Errore caricamento impianto:", err);
    throw createError({
      statusCode: 500,
      statusMessage: "Errore caricamento impianto",
    });
  } finally {
    client.release();
  }
});
