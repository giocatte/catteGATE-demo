import { defineEventHandler, readBody, getRouterParam } from "h3";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const url = getRouterParam(event, "url");
  const body = await readBody(event);
  const add = Array.isArray(body.add) ? body.add : body.add ? [body.add] : [];
  const del = Array.isArray(body.del) ? body.del : body.del ? [body.del] : [];

  const client = await pool.connect();
  try {
    let aggiunti = 0;
    let rimossi = 0;

    await client.query("BEGIN");

    // Aggiungi associazioni
    for (const username of add) {
      await client.query(
        `INSERT INTO tbr_utente_impianto (username, urlimpianto)
         VALUES ($1, $2)
         ON CONFLICT DO NOTHING`,
        [username, url]
      );
      aggiunti++;
    }

    // Rimuovi associazioni
    for (const username of del) {
      const result = await client.query(
        `DELETE FROM tbr_utente_impianto
         WHERE username = $1 AND urlimpianto = $2`,
        [username, url]
      );
      rimossi += result.rowCount || 0;
    }

    await client.query("COMMIT");

    return {
      success: true,
      aggiunti,
      rimossi,
      messaggio: `Aggiunti: ${aggiunti}, Rimossi: ${rimossi}`,
    };
  } catch (err) {
    await client.query("ROLLBACK");
    console.error("Errore associazione utenti:", err);
    throw createError({
      statusCode: 500,
      message: "Errore durante la modifica delle associazioni utenti",
    });
  } finally {
    client.release();
  }
});
