import { defineEventHandler, getQuery, getCookie } from "h3";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const filtro = query.filtro?.toString().toLowerCase() || "";

  const selectedTipo = query.tipoimpianto ? (Array.isArray(query.tipoimpianto) ? query.tipoimpianto : [query.tipoimpianto]) : [];
  const selectedCliente = query.cliente ? (Array.isArray(query.cliente) ? query.cliente : [query.cliente]) : [];
  const selectedCommessa = query.commessa ? (Array.isArray(query.commessa) ? query.commessa : [query.commessa]) : [];
  const selectedStato = query.stato ? (Array.isArray(query.stato) ? query.stato : [query.stato]) : [];

  const res = await getUserFromPiniaSession(event)
  let username, categoria = null
  if (res) {
    username = res.username
    categoria = res.categoria
  }
  if (!username) {
    return createError({ statusCode: 401, statusMessage: "Non autorizzato" });
  }

  let conditions: string[] = [];
  let values: any[] = [];
  let idx = 1;

  // Filtro su nome/url
  if (filtro) {
    conditions.push(`(LOWER(impianto.nome) LIKE $${idx} OR LOWER(impianto.url) LIKE $${idx})`);
    values.push(`%${filtro}%`);
    idx++;
  }

  if (selectedTipo.length > 0) {
    conditions.push(`impianto.tipoimpianto = ANY($${idx}::text[])`);
    values.push(selectedTipo);
    idx++;
  }

  if (selectedCliente.length > 0) {
    conditions.push(`impianto.cliente = ANY($${idx}::text[])`);
    values.push(selectedCliente);
    idx++;
  }

  if (selectedCommessa.length > 0) {
    conditions.push(`impianto.commessa = ANY($${idx}::text[])`);
    values.push(selectedCommessa);
    idx++;
  }

  if (selectedStato.length > 0) {
    conditions.push(`impianto.stato = ANY($${idx}::text[])`);
    values.push(selectedStato);
    idx++;
  }

  // Aggiungiamo condizione per utenti normali
  let fromClause = "FROM impianto";
  if (categoria === "Utente") {
    if (!username) {
      throw createError({ statusCode: 401, message: "Utente non autenticato" });
    }

    fromClause += `
      INNER JOIN tbr_utente_impianto 
      ON impianto.url = tbr_utente_impianto.urlimpianto
      AND tbr_utente_impianto.username = $${idx}`;
    values.push(username);
    idx++;

    //Esclusione vista Impianti scaduti per gli Utenti non Amministratori
    conditions.push(`(impianto.scadenzaimpianto IS NULL OR impianto.scadenzaimpianto > CURRENT_DATE)`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let client;
  try {
    client = await pool.connect();
    const result = await client.query(
      `SELECT impianto.url, impianto.nome, impianto.percorsoiniziale, impianto.scheme,
              impianto.tipoimpianto, impianto.commessa, impianto.cliente,
              impianto.stato, impianto.scadenzaimpianto
       ${fromClause}
       ${whereClause}
       ORDER BY impianto.nome ASC`,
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
