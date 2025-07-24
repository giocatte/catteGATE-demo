import { defineEventHandler, readBody } from 'h3'
import db from '~/server/utils/db'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireSuperAdmin(event)
  const username = user.username
  const categoria = user.categoria

  const body = await readBody(event)

  const {
    mac,
    seriale,
    modello,
    stato,
    sito,
    note
  } = body

  if (!mac || !seriale || !modello || !stato || !sito) {
    throw createError({ statusCode: 400, message: 'Dati obbligatori mancanti' })
  }

  const client = await db.connect()
  try {

    await client.query('BEGIN')

    // Inserimento nel mobilerouter
    await client.query(`
      INSERT INTO mobilerouter (
        maclaninterna, seriale, modello, stato, sito, note
      ) VALUES ($1, $2, $3, $4, $5, $6)
    `, [mac, seriale, modello, stato, sito, note || ''])

    // Rimozione dal prontuario
    await client.query(`
      DELETE FROM mobilerouterpronti WHERE maclaninterna = $1
    `, [mac])

    await client.query('COMMIT')
    client.release()

    return { success: true }
  } catch (err) {
    client.release()
    console.error('Errore inserimento dispositivo:', err)
    throw createError({ statusCode: 500, message: 'Errore durante la creazione del dispositivo' })
  }
})
