import { defineEventHandler, getQuery, getRouterParam, H3Event } from "h3";
import pool from "@/server/utils/db";
import { requireSuperAdmin } from "~/server/utils/auth";

export default defineEventHandler(async (event: H3Event) => {

  const user = await requireSuperAdmin(event)
  const username = user.username
  const categoria = user.categoria

  const query = getQuery(event);
  const mostraAssociati = query.associati === "true";

  let result;

  if (mostraAssociati) {
    // Solo impianti associati all'utente
    result = await pool.query(
      `
      SELECT 
        i.url AS id,
        '#' AS parent,
        i.nome AS text
      FROM impianto i
      INNER JOIN tbr_utente_impianto ui ON ui.urlimpianto = i.url
      WHERE ui.username = $1
      ORDER BY i.nome ASC
    `,
      [username]
    );
  } else {
    // Solo impianti associabili (non ancora associati all'utente)
    result = await pool.query(
      `
      SELECT 
        i.url AS id,
        '#' AS parent,
        i.nome AS text
      FROM impianto i
      WHERE NOT EXISTS (
        SELECT 1 FROM tbr_utente_impianto ui 
        WHERE ui.urlimpianto = i.url AND ui.username = $1
      )
      ORDER BY i.nome ASC
    `,
      [username]
    );
  }

  return result.rows.map((row: any) => ({
    id: row.id,
    parent: "#",
    text: row.text,
    state: { opened: true },
  }));
});
