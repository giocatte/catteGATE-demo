import { defineEventHandler, getRouterParam, getQuery } from "h3";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  //getCookie(event, "user");<- ELIMINARE, NON VA
  const res = await getUserFromPiniaSession(event)

  let username, categoria = null
  if (res) {
    username = res.username
    categoria = res.categoria
  }

  if (!username || categoria != 'SuperAmministratore') {
    return createError({ statusCode: 401, statusMessage: "Non autorizzato" });
  }

  const responsabile = username;

  const url = getRouterParam(event, "url");
  const query = getQuery(event);
  const mostraAssociati = query.associati === "true";

  try {
    let result;

    if (mostraAssociati) {
      result = await pool.query(
        `SELECT u.username AS id, u.nome, u.cognome, u.categoria, u.valido
         FROM tbr_utente_impianto t
         JOIN utente u ON t.username = u.username
         WHERE t.urlimpianto = $1
         ORDER BY u.cognome, u.nome`,
        [url]
      );
    } else {
      result = await pool.query(
        `SELECT u.username AS id, u.nome, u.cognome, u.categoria, u.valido
         FROM utente u
         WHERE u.valido = true
         AND NOT EXISTS (
           SELECT 1 FROM tbr_utente_impianto t WHERE t.urlimpianto = $1 AND t.username = u.username
         )
         ${categoria !== "SuperAmministratore"
          ? "AND u.usernameresponsabile = $2"
          : ""
        }
         ORDER BY u.cognome, u.nome`,
        categoria !== "SuperAmministratore" ? [url, responsabile] : [url]
      );
    }

    return result.rows.map((u) => ({
      id: u.id,
      parent: responsabile || "#",
      text: u.id,
      children: false,
      data: {
        nome: u.nome,
        cognome: u.cognome,
        categoria: u.categoria,
        valido: u.valido,
      },
      state: {
        selected: mostraAssociati,
        disabled: mostraAssociati && categoria !== "SuperAmministratore",
        opened: true,
      },
      li_attr: {
        title: `${u.id} (${u.nome || ""} ${u.cognome || ""})`,
      },
    }));
  } catch (e) {
    console.error("Errore query utenti:", e);
    return createError({
      statusCode: 500,
      statusMessage: "Errore durante il recupero utenti",
    });
  }
});
