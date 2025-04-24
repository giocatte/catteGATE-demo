// server/api/mobilerouter/nuovo.post.ts
import { defineEventHandler, createError } from 'h3'
import pool  from '@/server/utils/db' // Assicurati che esista
import crypto from 'crypto'

function generaMac() {
  const mac = crypto.randomBytes(6)
  // imposta il secondo bit del primo byte a 0 per evitare MAC multicast
  mac[0] = (mac[0] & 0xfe)
  return mac.toString('hex').toUpperCase().match(/.{1,2}/g)?.join('') || ''
}

export default defineEventHandler(async (event) => {
  const nuovoMac = generaMac()

  try {
    const client = await pool.connect()

    try {
      const query = `INSERT INTO mobilerouter (maclaninterna) VALUES ($1) RETURNING maclaninterna`
      const result = await client.query(query, [nuovoMac])

      return {
        success: true,
        mac: result.rows[0].maclaninterna.trim()
      }
    } finally {
      client.release()
    }
  } catch (err) {
    console.error('Errore inserimento MAC:', err)
    throw createError({
      statusCode: 500,
      statusMessage: 'Errore durante la creazione del MobileRouter'
    })
  }
})
