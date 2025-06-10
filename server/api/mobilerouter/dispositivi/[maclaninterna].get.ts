// api/mobilerouter/dispositivi/[maclaninterna].get.ts
import { defineEventHandler, getRouterParam } from 'h3'
import pool from '~/server/utils/dbMR'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const user = await requireSuperAdmin(event)
  const username = user.username
  const categoria = user.categoria

  const mac = getRouterParam(event, 'maclaninterna') as string
  console.log("got mac:", mac)
  if (!mac) {
    throw createError({ statusCode: 400, message: 'MAC mancante' })
  }

  try {
    const client = await pool.connect()

    const result = await client.query(
      `SELECT maclaninterna, maclanesterna, imeimodem, numerosim, dataspedizione, ddtspedizione, stato, seriale, macwirelesslan, indirizzolan, range_dhcp, url_dyndns, client_vpn, server_vpn, root_password, note, sito, modello, ip_vpn, inizio_collegamento
      FROM public.mobilerouter
      WHERE maclaninterna = $1 LIMIT 1`,
      [mac]
    )

    client.release()

    if (result.rowCount === 0) {
      throw createError({ statusCode: 404, message: 'Dispositivo non trovato' })
    }
    console.log("result getDispositivo:", result.rows[0])
    return result.rows[0]
  } catch (err) {
    console.error('Errore fetch mobilerouter:', err)
    throw createError({ statusCode: 500, message: 'Errore durante il caricamento del dispositivo' })
  }
})
