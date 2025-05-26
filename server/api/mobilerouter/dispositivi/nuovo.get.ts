import dbMR from '@/server/utils/dbMR'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireSuperAdmin(event)
  const username = user.username
  const categoria = user.categoria

  try {
    const client = await dbMR.connect()

    const [macResult, modelliResult, statiResult, sitiResult] = await Promise.all([
      client.query(`SELECT maclaninterna FROM mobilerouterpronti LIMIT 1`),
      client.query(`SELECT DISTINCT modello FROM mobilerouter WHERE modello IS NOT NULL ORDER BY modello ASC`),
      client.query(`SELECT unnest(enum_range(NULL::statomobilerouter)) AS stato`),
      client.query(`SELECT DISTINCT sito FROM mobilerouter WHERE sito IS NOT NULL ORDER BY sito ASC`)
    ])

    client.release()

    return {
      macDisponibile: macResult.rows[0]?.maclaninterna || null,
      modelli: modelliResult.rows.map(row => row.modello),
      stati: statiResult.rows.map(row => row.stato),
      siti: sitiResult.rows.map(row => row.sito),
    }
  } catch (err) {
    console.error('Errore caricamento dati nuovo dispositivo:', err)
    throw createError({ statusCode: 500, message: 'Errore nel caricamento iniziale' })
  }
})
