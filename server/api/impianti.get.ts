import { defineEventHandler, getQuery, getCookie } from "h3";
import { getSessionUser } from "@/server/utils/session";
import pg from "pg";

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const username = getCookie(event, "username"); // oppure JWT/pinia state
  const categoria = getCookie(event, "categoria");

  if (!username) {
    return sendError(
      event,
      createError({ statusCode: 401, message: "Utente non autenticato" })
    );
  }

  const filters = [];
  const values = [];
  let index = 1;

  let sql = `
    SELECT url, nome, percorsoiniziale, scheme, scadenzaimpianto, tipoimpianto,
           commessa, cliente, stato
    FROM impianto
    INNER JOIN tbr_utente_impianto ON impianto.url = tbr_utente_impianto.urlimpianto
    WHERE username = $${index++}
  `;
  values.push(username);

  if (query.filtro) {
    sql += ` AND ((url ILIKE $${index}) OR (nome ILIKE $${index + 1}))`;
    values.push(`%${query.filtro}%`, `%${query.filtro}%`);
    index += 2;
  }

  if (query.tipoimpianto) {
    sql += ` AND tipoimpianto = ANY($${index++})`;
    values.push(
      query.tipoimpianto instanceof Array
        ? query.tipoimpianto
        : [query.tipoimpianto]
    );
  }

  if (categoria !== "Utente") {
    if (query.commessa) {
      sql += ` AND commessa = ANY($${index++})`;
      values.push(
        query.commessa instanceof Array ? query.commessa : [query.commessa]
      );
    }
    if (query.cliente) {
      sql += ` AND cliente = ANY($${index++})`;
      values.push(
        query.cliente instanceof Array ? query.cliente : [query.cliente]
      );
    }
    if (query.stato) {
      sql += ` AND stato = ANY($${index++})`;
      values.push(query.stato instanceof Array ? query.stato : [query.stato]);
    }
  }

  sql += ` ORDER BY nome ASC`;

  try {
    const client = await pool.connect();
    const result = await client.query(sql, values);
    client.release();

    const output = result.rows.map((row) => ({
      nome: row.nome,
      url: row.url,
      percorsoiniziale: row.percorsoiniziale,
      scheme: row.scheme,
      tipoimpianto: row.tipoimpianto,
      commessa: categoria !== "Utente" ? row.commessa : undefined,
      cliente: categoria !== "Utente" ? row.cliente : undefined,
      stato: categoria !== "Utente" ? row.stato : undefined,
      scadenzaimpianto: row.scadenzaimpianto?.getTime(),
    }));

    return output;
  } catch (err) {
    console.error("Errore query impianti:", err);
    return sendError(
      event,
      createError({ statusCode: 500, message: "Errore interno server" })
    );
  }
});
