import { defineEventHandler, getRouterParam } from "h3";
import {getTenantDatabaseConnection} from "~/server/utils/db";

export default defineEventHandler(async (event) => {
  const url = getRouterParam(event, "url");

  const client = await getTenantDatabaseConnection(event)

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
