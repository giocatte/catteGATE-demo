import { defineEventHandler, readBody } from "h3";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  const {
    nome,
    url,
    idmobilerouter,
    percorsoiniziale,
    scheme,
    tipoimpianto,
    commessa,
    cliente,
    stato,
    scadenzaimpianto,
    username,
  } = body;

  if (!nome || !url || !idmobilerouter) {
    throw createError({
      statusCode: 400,
      statusMessage: "Nome, URL, idmobilerouter sono obbligatori.",
    });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Inserimento impianto
    await client.query(
      `INSERT INTO impianto (
          nome, url, idmobilerouter, percorsoiniziale, scheme,
          tipoimpianto, commessa, cliente, stato, scadenzaimpianto
        ) VALUES (
          $1, $2, $3, $4, $5,
          $6, $7, $8, $9, $10
        )`,
      [
        nome,
        url,
        idmobilerouter,
        percorsoiniziale,
        scheme,
        tipoimpianto,
        commessa,
        cliente,
        stato,
        scadenzaimpianto ? new Date(scadenzaimpianto) : null,
      ]
    );

    // Associazione utente-impianto
    await client.query(
      `INSERT INTO tbr_utente_impianto (username, urlimpianto) VALUES ($1, $2)`,
      [username, url]
    );

    await client.query("COMMIT");

    return { success: true, messaggio: "Impianto e associazione inseriti con successo" };
  } catch (err: any) {
    await client.query("ROLLBACK");
    console.error("Errore inserimento impianto:", err.message, err.stack);
    throw createError({
      statusCode: 500,
      message: err.message || "Errore durante l'inserimento nel database.",
    });
  } finally {
    client.release();
  }
});
