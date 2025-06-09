import { defineEventHandler, getRouterParam, readBody, createError } from 'h3'
import pool from '@/server/utils/db'
import { requireAdmin } from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)

  const username = getRouterParam(event, 'username')
  const body = await readBody(event)
  const add: string[] = body.add || []
  const del: string[] = body.del || []

  if (!username) {
    throw createError({ statusCode: 400, statusMessage: 'Username utente mancante' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    // Rimuovi associazioni
    if (del.length > 0) {
      await client.query(
        'DELETE FROM tbr_utente_impianto WHERE username = $1 AND urlimpianto = ANY($2)',
        [username, del]
      )
    }

    // Aggiungi associazioni (ignora se già presenti)
    if (add.length > 0) {
      for (const url of add) {
        await client.query(
          'INSERT INTO tbr_utente_impianto (urlimpianto, username) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [url, username]
        )
      }
    }

    await client.query('COMMIT')
    return {
      success: true,
      aggiunti: add.length,
      rimossi: del.length,
    }
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Errore associazione impianti:', err)
    throw createError({ statusCode: 500, statusMessage: String(err) })
  } finally {
    client.release()
  }
})

/*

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

*/