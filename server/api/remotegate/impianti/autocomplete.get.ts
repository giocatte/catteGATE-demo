// server/api/remotegate/impianti/autocomplete.get.ts
import { defineEventHandler } from "h3";
import { getTenantDatabaseConnection } from "@/server/utils/db";
import { requireUser } from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await requireUser(event)
  const username = user.username
  const categoria = user.categoria

  const fields =
    categoria === "Utente"
      ? ["tipoimpianto"]
      : ["nome", "commessa", "cliente", "stato"];

  const result: Record<string, string[]> = {}

  const client = await getTenantDatabaseConnection(event)

  try {
    for (const field of fields) {
      let query = `SELECT DISTINCT ${field} FROM impianto `;
      let params: any[] = [];

      if (categoria === "Utente") {
        query += `
          INNER JOIN tbr_utente_impianto 
            ON impianto.url = tbr_utente_impianto.urlimpianto 
          WHERE username = $1 
            AND ${field} IS NOT NULL`;
        params = [username];
      } else {
        query += `WHERE ${field} IS NOT NULL`;
      }

      const { rows } = await client.query(query, params);

      // rimuovo stringhe vuote
      result[field] = rows
        .map((r) => r[field])
        .filter((v) => typeof v === "string" && v.trim() !== "");
    }

    // aggiungo la tipologia impianto come campo separato
    const { rows: tipoRows } = await client.query(
      ` SELECT nome, img
        FROM public.tipologia_impianto
        ORDER BY nome ASC`
    )

    result["tipologia_impianto"] = tipoRows
      .map((r) => r.nome)
      .filter((v) => typeof v === "string" && v.trim() !== "")

    return result;
  } catch (err) {
    console.error("Errore autocomplete DB:", err);
    throw createError({ statusCode: 500, message: "Errore database" });
  } finally {
    client.release();
  }
})
