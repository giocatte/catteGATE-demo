import { defineEventHandler, readBody } from "h3";
import { getTenantDatabaseConnection } from "@/server/utils/db";
import { requireSuperAdmin } from "@/server/utils/auth";

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)
  const body = await readBody(event);
  const {
    username,
    password,
    nome,
    cognome,
    email,
    categoria,
    societa,
    valido,
    usernameresponsabile,
  } = body;

  // Mock temporaneo del responsabile
  // const usernameresponsabile = categoria !== "SuperAmministratore" ? "admin" : null;

  const client = await getTenantDatabaseConnection(event)
  try {
    await client.query(
      `INSERT INTO utente (
        username, password, nome, cognome, email, categoria, societa,
        valido, usernameresponsabile, passworderrate, livello
      )
      VALUES ($1, public.crypt($2, public.gen_salt('bf')), $3, $4, $5, $6, $7, $8, $9, 0, 0)`,
      [
        username,
        password,
        nome,
        cognome,
        email,
        categoria,
        societa,
        valido,
        usernameresponsabile.length ? usernameresponsabile : null,
      ]
    );

    return { success: true, message: "Utente creato con successo" };
  } catch (err) {
    console.error("Errore inserimento utente:", err);
    throw createError({
      statusCode: 500,
      statusMessage: `Errore inserimento utente: ${err instanceof Error ? err.message.includes('duplicate key') ? `Utente gia' presente con la stessa email!` : `${err}` : `${err}`}`,
      message: err instanceof Error ? err.message : String(err) || "Errore sconosciuto",
    });
  } finally {
    client.release()
  }
});
