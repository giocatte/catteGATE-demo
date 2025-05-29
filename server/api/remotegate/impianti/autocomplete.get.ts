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
      ? ["tipoimpianto"]
      : ["nome", "tipoimpianto", "commessa", "cliente", "stato"];

  const result: Record<string, string[]> = {};

  const client = await pool.connect();

  try {
    for (const field of fields) {
      let query = `SELECT DISTINCT ${field} FROM impianto `;
      let params: any[] = [];

      if (categoria === "Utente") {
        query += `INNER JOIN tbr_utente_impianto ON impianto.url = tbr_utente_impianto.urlimpianto WHERE username = $1 AND ${field} IS NOT NULL`;
        params = [username];
      } else {
        query += `WHERE ${field} IS NOT NULL`;
      }

      const { rows } = await client.query(query, params);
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

// JSON utilizzato da tomcat originarialmente
// {
//   "tipoimpianto": [
//       "plantMANAGER LT",
//       "KIS",
//       "plantMANAGER LD",
//       "plantMANAGER",
//       "pCO WEB",
//       "plantMANAGER XS"
//   ],
//   "commessa": [
//       "0287-18",
//       "0172-21",
//       "0833_21 (0323-16)",
//       "0320-22",
//       "0383-21",
//       "0611_23",
//       "0321-22",
//       "0446_23",
//       "0233-18",
//       "0378_24"
//   ],
//   "cliente": [
//       "TMI",
//       "MONASTERO S. MARIA DELLA NEVE",
//       "UNIVERSITA' DI PADOVA",
//       "MIRAMARE VILLAGE SRL",
//       "ZAMA SPORT",
//       "WINDTECH"
//   ],
//   "stato": [
//       "ATTIVO",
//       "EXPIRED"
//   ]
// }
