import { defineEventHandler, getQuery } from "h3";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const filtro = query.filtro?.toString().toLowerCase() || "";

  const selectedTipo = query.tipoimpianto ? (Array.isArray(query.tipoimpianto) ? query.tipoimpianto : [query.tipoimpianto]) : [];
  const selectedCliente = query.cliente ? (Array.isArray(query.cliente) ? query.cliente : [query.cliente]) : [];
  const selectedCommessa = query.commessa ? (Array.isArray(query.commessa) ? query.commessa : [query.commessa]) : [];
  const selectedStato = query.stato ? (Array.isArray(query.stato) ? query.stato : [query.stato]) : [];

  let conditions: string[] = [];
  let values: any[] = [];
  let idx = 1;

  // Filtro su nome/url
  if (filtro) {
    conditions.push(`(LOWER(nome) LIKE $${idx} OR LOWER(url) LIKE $${idx})`);
    values.push(`%${filtro}%`);
    idx++;
  }

  // Filtro su tipoimpianto
  if (selectedTipo.length > 0) {
    conditions.push(`tipoimpianto = ANY($${idx}::text[])`);
    values.push(selectedTipo);
    idx++;
  }

  // Filtro su cliente
  if (selectedCliente.length > 0) {
    conditions.push(`cliente = ANY($${idx}::text[])`);
    values.push(selectedCliente);
    idx++;
  }

  // Filtro su commessa
  if (selectedCommessa.length > 0) {
    conditions.push(`commessa = ANY($${idx}::text[])`);
    values.push(selectedCommessa);
    idx++;
  }

  // Filtro su stato
  if (selectedStato.length > 0) {
    conditions.push(`stato = ANY($${idx}::text[])`);
    values.push(selectedStato);
    idx++;
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let client;
  try {
    client = await pool.connect();
    const result = await client.query(
      `SELECT url, nome, percorsoiniziale, scheme, tipoimpianto, commessa, cliente, stato, scadenzaimpianto
       FROM impianto
       ${whereClause}
       ORDER BY nome ASC`,
      values
    );

    return result.rows;
  } catch (err) {
    console.error("Errore DB:", err);
    throw createError({ statusCode: 500, message: "Errore database" });
  } finally {
    client?.release();
  }
});
