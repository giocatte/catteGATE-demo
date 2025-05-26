import { defineEventHandler, getCookie } from "h3";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {

  const cookie = getCookie(event, "user");

  if (!cookie) {
    throw createError({ statusCode: 401, message: "Non autorizzato" });
  }

  const user = JSON.parse(cookie);
  const username = user.username
  const categoria = user.categoria;

  const fields =
    categoria === "Utente"
      ? ["societa"]
      : ["societa"];

  const result: Record<string, string[]> = {};

  const client = await pool.connect();

  try {
    for (const field of fields) {
      const { rows } = await client.query(
        `SELECT DISTINCT ${field}
         FROM utente
         WHERE ${field} IS NOT NULL`//,
        // [username]
      );
      //devo rimuovere i valori vuoti, causano errore nei filtri lato client
      result[field] = rows
        .map((r) => r[field])
        .filter((v) => typeof v === 'string' && v.trim() !== '');
    }

    return result;
  } catch (err) {
    console.error("Errore autocomplete DB:", err);
    throw createError({ statusCode: 500, message: "Errore database" });
  } finally {
    client.release();
  }
});