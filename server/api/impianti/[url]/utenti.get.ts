import { defineEventHandler, getRouterParam, getQuery } from "h3";
import pool from "@/server/utils/db";
import { useUserStore } from '@/stores/user'
const sessionUser = useUserStore()

export default defineEventHandler(async (event) => {
  const url = getRouterParam(event, "url");
  const query = getQuery(event);
  const associati = query.associati === "true";

  if (!sessionUser) {
    return createError({ statusCode: 401, statusMessage: "Non autorizzato" });
  }

  try {
    if (associati) {
      // Utenti attualmente associati a questo impianto
      const { rows } = await pool.query(
        `
        SELECT u.username, u.nome, u.cognome, u.categoria, u.valido, u.usernameresponsabile
        FROM utente u
        JOIN tbr_utente_impianto t ON u.username = t.username
        WHERE t.urlimpianto = $1
      `,
        [url]
      );

      return rows.map((row) => ({
        id: row.username,
        parent: row.usernameresponsabile || "#",
        text: row.username,
        type: row.valido ? "active" : "blocked",
        children: false,
        data: {
          nome: row.nome,
          cognome: row.cognome,
          categoria: row.categoria,
          valido: row.valido,
        },
        state: {
          selected: true,
          disabled: row.usernameresponsabile === null,
          opened: true,
        },
        li_attr: {
          title: `${row.username} (${row.nome} ${row.cognome})`,
        },
      }));
    } else {
      // Utenti associabili: figli dell’utente loggato NON già associati all’impianto
      const { rows } = await pool.query(
        `
        SELECT u.username, u.nome, u.cognome, u.categoria, u.valido, u.usernameresponsabile
        FROM utente u
        WHERE u.usernameresponsabile = $1
        AND u.username NOT IN (
          SELECT username FROM tbr_utente_impianto WHERE urlimpianto = $2
        )
      `,
        [sessionUser.username, url]
      );

      return rows.map((row) => ({
        id: row.username,
        parent: row.usernameresponsabile || "#",
        text: row.username,
        type: row.valido ? "active" : "blocked",
        children: false,
        state: {
          selected: false,
          disabled: false,
          opened: true,
        },
        li_attr: {
          title: `${row.username} (${row.nome} ${row.cognome})`,
        },
        data: {
          nome: row.nome,
          cognome: row.cognome,
          categoria: row.categoria,
          valido: row.valido,
        },
      }));
    }
  } catch (err) {
    console.error("Errore query utenti associati/associabili:", err);
    return createError({
      statusCode: 500,
      statusMessage: "Errore query utenti",
    });
  }
});
