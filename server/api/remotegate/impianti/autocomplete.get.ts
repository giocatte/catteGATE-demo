import { defineEventHandler, getCookie } from "h3";
import pool from "@/server/utils/db";

export default defineEventHandler(async (event) => {
  const username = getCookie(event, "username") || "mondosfera";
  const categoria = getCookie(event, "categoria") || "Admin";

  if (!username) {
    throw createError({ statusCode: 401, message: "Utente non autenticato" });
  }

  const fields =
    categoria === "Utente"
      ? ["tipoimpianto"]
      : ["nome", "tipoimpianto", "commessa", "cliente", "stato"];

  const result: Record<string, string[]> = {};

  const client = await pool.connect();

  try {
    for (const field of fields) {
      const { rows } = await client.query(
        `SELECT DISTINCT ${field}
         FROM impianto
         INNER JOIN tbr_utente_impianto ON impianto.url = tbr_utente_impianto.urlimpianto
         WHERE username = $1 AND ${field} IS NOT NULL`,
        [username]
      );
      result[field] = rows.map((r) => r[field]);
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
