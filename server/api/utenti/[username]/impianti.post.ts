// /server/api/utenti/[username]/impianti.post.ts
import { defineEventHandler, getRouterParam, readBody } from "h3";
import { getUserFromPiniaSession } from "@/server/utils/auth";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const user = await getUserFromPiniaSession(event);
  if (!user) {
    return sendError(
      event,
      createError({ statusCode: 401, message: "Unauthorized" })
    );
  }

  const username = getRouterParam(event, "username");
  const body = await readBody(event);

  let aggiunti = 0;
  let rimossi = 0;

  if (Array.isArray(body.add)) {
    for (const url of body.add) {
      await pool.query(
        `
        INSERT INTO tbr_utente_impianto (username, urlimpianto)
        VALUES ($1, $2)
        ON CONFLICT DO NOTHING
      `,
        [username, url]
      );
      aggiunti++;
    }
  }

  if (Array.isArray(body.del)) {
    for (const url of body.del) {
      await pool.query(
        `
        DELETE FROM tbr_utente_impianto
        WHERE username = $1 AND urlimpianto = $2
      `,
        [username, url]
      );
      rimossi++;
    }
  }

  return {
    success: true,
    message: `Aggiunti: ${aggiunti}, Rimossi: ${rimossi}`,
  };
});
