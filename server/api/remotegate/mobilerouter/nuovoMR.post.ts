// server/api/mobilerouter/nuovoMR.post.ts
import { defineEventHandler } from 'h3'
import {getTenantDatabaseConnection} from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  const clientMR = await getTenantDatabaseConnection(event)

  try {
    const result = await clientMR.query(`
      SELECT maclaninterna, sito, seriale, maclanesterna
      FROM public.mobilerouterpronti
      WHERE maclaninterna IS NOT NULL
      LIMIT 1
    `)

    const stati = await clientMR.query(`
      SELECT * FROM public.elencostatimobilerouter
    `)

    const modelli = await clientMR.query(`
      SELECT * FROM public.modellimobilerouter
    `)

    const siti = await clientMR.query(`
      SELECT DISTINCT sito FROM public.mobilerouterpronti
      WHERE sito IS NOT NULL AND sito <> ''
      ORDER BY sito
    `)

    if (result.rows.length === 0) {
      throw createError({
        statusCode: 404,
        message: 'Nessun mobilerouter disponibile.',
      })
    }

    const row = result.rows[0]

    return {
      mac: row.maclaninterna,
      seriale: row.seriale,
      stati: stati.rows,
      modelli: modelli.rows,
      siti: siti.rows.map(s => s.sito)
    }
  } catch (err: any) {
    console.error('Errore selezione mobilerouter:', err.message)
    throw createError({
      statusCode: 500,
      message: err.message || 'Errore durante il recupero del mobilerouter.',
    })
  } finally {
    clientMR.release()
  }
})
