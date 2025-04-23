import { defineEventHandler, getQuery } from "h3";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const filtro = query.filtro?.toString().toLowerCase() || "";

  let client;
  try {
    client = await pool.connect();
  } catch (err) {
    console.error("errore in connessione DB:", err);
  }

  try {
    const result = await client?.query(
      `SELECT url, nome, percorsoiniziale, scheme, tipoimpianto, commessa, cliente, stato, scadenzaimpianto
       FROM impianto
       WHERE LOWER(nome) LIKE $1 OR LOWER(url) LIKE $1`,
      [`%${filtro}%`]
    );

    return result?.rows;
  } catch (err) {
    console.error("Errore DB:", err);
    throw createError({ statusCode: 500, message: "Errore database" });
  } finally {
    client?.release();
  }
});
