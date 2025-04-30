// /server/api/utenti/[username]/impianti.get.ts
import { defineEventHandler, getQuery, getRouterParam, H3Event } from "h3";
import { getUserFromPiniaSession } from "@/server/utils/auth";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event: H3Event) => {
  const usernameParam = getRouterParam(event, "username");
  const user = await getUserFromPiniaSession(event);
  if (!user) {
    return sendError(
      event,
      createError({ statusCode: 401, message: "Unauthorized" })
    );
  }

  const results = await pool.query(
    `
    SELECT 
      i.url AS id,
      '#' AS parent,
      i.nome AS text,
      CASE WHEN ui.username IS NOT NULL THEN true ELSE false END AS selected
    FROM impianto i
    LEFT JOIN tbr_utente_impianto ui ON ui.urlimpianto = i.url AND ui.username = $1
    ORDER BY i.nome ASC
  `,
    [usernameParam]
  );

  return results.rows.map((row: any) => ({
    id: row.id,
    parent: "#",
    text: row.text,
    state: row.selected ? { selected: true } : undefined,
  }));
});
