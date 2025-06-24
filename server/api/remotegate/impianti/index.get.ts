import { defineEventHandler, getQuery, createError } from "h3";
import pool from "@/server/utils/dbMR";
import { requireUser } from "@/server/utils/auth";

export default defineEventHandler(async (event) => {
  const query = getQuery(event);
  const filtro = query.filtro?.toString().toLowerCase() || "";

  const selectedTipo = query.tipoimpianto ? (Array.isArray(query.tipoimpianto) ? query.tipoimpianto : [query.tipoimpianto]) : [];
  const selectedCliente = query.cliente ? (Array.isArray(query.cliente) ? query.cliente : [query.cliente]) : [];
  const selectedCommessa = query.commessa ? (Array.isArray(query.commessa) ? query.commessa : [query.commessa]) : [];
  const selectedStato = query.stato ? (Array.isArray(query.stato) ? query.stato : [query.stato]) : [];

  // ✅ Ottengo utente autenticato e categoria
  const user = await requireUser(event);
  const { username, categoria } = user;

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

  // Condizione per utenti normali
  let fromClause = "FROM remotegate_it.impianto";
  // ✅ Se è Utente normale, filtro per impianti assegnati
  if (categoria === "Utente") {
    fromClause += `
      INNER JOIN remotegate_it.tbr_utente_impianto 
      ON impianto.url = tbr_utente_impianto.urlimpianto
      AND remotegate_it.tbr_utente_impianto.username = $${idx}`;
    values.push(username);
    idx++;

    //Esclusione vista Impianti scaduti per gli Utenti non Amministratori
    conditions.push(`(impianto.scadenzaimpianto IS NOT NULL AND impianto.scadenzaimpianto > CURRENT_DATE)`); //impianto.scadenzaimpianto IS NULL OR 
  }

  // MOD: Join con mobilerouter per utenti non 'Utente'
  fromClause += `
    LEFT JOIN public.mobilerouter 
    ON impianto.idmobilerouter = mobilerouter.maclaninterna`;


  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

  let client;
  try {
    client = await pool.connect();
    const result = await client.query(
      `SELECT impianto.url, impianto.nome, impianto.percorsoiniziale, impianto.scheme,
              impianto.tipoimpianto, impianto.commessa, impianto.cliente,
              impianto.stato, impianto.scadenzaimpianto,
              mobilerouter.ip_vpn, mobilerouter.inizio_collegamento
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
