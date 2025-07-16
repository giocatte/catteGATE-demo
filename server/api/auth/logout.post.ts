import { defineEventHandler, readBody } from "h3";
import { getTenantDatabaseConnection } from "~/server/utils/db";

const config = useRuntimeConfig();

export default defineEventHandler(async (event) => {
  const body = await readBody(event);

  const query = getQuery(event)

  const username = query.username

  if (!username) {
    return createError({
      statusCode: 400,
      statusMessage: "Username richiesto",
    });
  }

  const pool = await getTenantDatabaseConnection(event)
  try {
    const result = await pool.query(
      "DELETE FROM sessione WHERE username = $1",
      [username]
    );

    if (result.rows.length === 0) {
      return { success: false, message: "Utente non trovato." };
    }
  } catch (err) {
    console.error("Errore login:", err);
    return createError({
      statusCode: 500,
      statusMessage: `Errore server login: ${err}`,
    });
  }
});
