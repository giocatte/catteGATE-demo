import { defineEventHandler, getRouterParam, readBody, createError } from 'h3'
import { getTenantDatabaseConnection } from '~/server/utils/db'
import { requireAdmin } from "~/server/utils/auth";

export default defineEventHandler(async (event) => {
  await requireAdmin(event)

  const username = getRouterParam(event, 'username')

  const body = await readBody(event)
  const add: string[] = Array.isArray(body.add) ? body.add : []
  const del: string[] = Array.isArray(body.del) ? body.del : []

  if (!username) {
    throw createError({ statusCode: 400, statusMessage: 'Username utente mancante' })
  }

  const client = await getTenantDatabaseConnection(event)
  try {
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
          'INSERT INTO tbr_utente_impianto (username, urlimpianto) VALUES ($1, $2) ON CONFLICT DO NOTHING',
          [username, url]
        )
      }
    }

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
    else throw createError({ statusCode: 500, message: String(err) })
  } finally {
    client.release()
  }
})