import { defineEventHandler, getRouterParam, readBody, createError } from 'h3'
import { getTenantDatabaseConnection } from '~/server/utils/db'
import { requireAdmin } from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  const user = await requireAdmin(event)

  const url = getRouterParam(event, 'url')
  const body = await readBody(event)
  const add: string[] = Array.isArray(body.add) ? body.add : []
  const del: string[] = Array.isArray(body.del) ? body.del : []

  if (!url) {
    throw createError({ statusCode: 400, statusMessage: 'URL impianto mancante' })
  }

  const client = await getTenantDatabaseConnection(event)
  try {
    await client.query('BEGIN')

    // Rimuovi associazioni
    if (del.length > 0) {
      await client.query(
        'DELETE FROM tbr_utente_impianto WHERE urlimpianto = $1 AND username = ANY($2)',
        [url, del]
      )
    }

    // Aggiungi associazioni (ignora se già presenti)
    if (add.length > 0) {
      for (const username of add) {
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
  } catch (err: any) {
    await client.query('ROLLBACK')
    if (String(err).includes('Utente non può essere associato ad un impianto se non lo è il suo amministratore!')) {
      throw createError({ statusCode: 500, message: 'Utente non può essere associato ad un impianto se non lo è il suo amministratore!' })
    }
    throw createError({ statusCode: 500, message: String(err) })
  } finally {
    client.release()
  }
})
