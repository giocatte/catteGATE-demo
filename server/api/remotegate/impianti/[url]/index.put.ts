import { defineEventHandler, getRouterParam, readBody, createError } from "h3";
import { getTenantDatabaseConnection } from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const url = getRouterParam(event, "url");
  const body = await readBody(event);

  const client = await getTenantDatabaseConnection(event)
  try {
    const query = `
      UPDATE impianto SET 
        nome = $1,
        idmobilerouter = $2,
        loginuser = $3,
        percorsoiniziale = $4,
        scheme = $5,
        scadenzaimpianto = $6,
        tipoimpianto = $7,
        commessa = $8,
        cliente = $9,
        stato = $10
      WHERE url = $11
    `;
    const values = [
      body.nome,
      body.idmobilerouter,
      body.loginuser,
      body.percorsoiniziale,
      body.scheme,
      body.scadenzaimpianto ? new Date(body.scadenzaimpianto) : null,
      body.tipoimpianto,
      body.commessa,
      body.cliente,
      body.stato,
      url,
    ];

    await client.query(query, values);

    return { success: true, message: "Impianto aggiornato con successo" };
  } catch (err: any) {
    console.error("Errore aggiornamento impianto:", err.message);
    throw createError({
      statusCode: 500,
      statusMessage: "Errore durante l'aggiornamento nel database.",
      message: err.message,
    });
  } finally {
    client.release()
  }
});
