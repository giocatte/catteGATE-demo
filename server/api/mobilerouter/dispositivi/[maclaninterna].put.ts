// api/mobilerouter/dispositivi/[maclaninterna].put.ts
import { defineEventHandler, getRouterParam, readBody } from 'h3'
import db from '~/server/utils/db'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireSuperAdmin(event)
  const username = user.username
  const categoria = user.categoria

  const mac = getRouterParam(event, 'maclaninterna') as string
  const body = await readBody(event)

  if (!mac) {
    throw createError({ statusCode: 400, message: 'MAC mancante' })
  }

  const client = await db.connect()
  try {

    // Esempio di aggiornamento base
    await client.query(`
      UPDATE public.mobilerouter SET
        seriale = $1,
        modello = $2,
        stato = $3,
        sito = $4,
        note = $5
      WHERE maclaninterna = $6
    `, [
      body.seriale,
      body.modello,
      body.stato,
      body.sito,
      body.note,
      mac
    ])

    client.release()

    return { success: true }
  } catch (err) {
    client.release()
    console.error('Errore update mobilerouter:', err)
    throw createError({ statusCode: 500, message: 'Errore durante il salvataggio del dispositivo' })
  }
})
