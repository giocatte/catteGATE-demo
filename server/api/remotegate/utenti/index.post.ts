import { defineEventHandler, readBody } from "h3";
import {getTenantDatabaseConnection} from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const user = requireSuperAdmin(event)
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

  try {
    const client = await getTenantDatabaseConnection(event)

    await client.query(
      `INSERT INTO utente (
        username, password, nome, cognome, email, categoria, societa,
        valido, usernameresponsabile, passworderrate, livello
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 0, 0)`,
      [
        username,
        password,
        nome,
        cognome,
        email,
        categoria,
        societa,
        valido,
        usernameresponsabile,
      ]
    );

    client.release();
    return { success: true, message: "Utente creato con successo" };
  } catch (err) {
    console.error("Errore inserimento utente:", err);
    throw createError({
      statusCode: 500,
      statusMessage: `Errore inserimento utente: ${err instanceof Error ? err.message.includes('duplicate key') ? `Utente gia' presente con la stessa email!` : `${err}` : `${err}`}`,
      message: err instanceof Error ? err.message : String(err) || "Errore sconosciuto",
    });
  }
});
