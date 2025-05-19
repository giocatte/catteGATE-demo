// server/api/mobilerouter/index.get.ts
import dbMR from '~/server/utils/dbMR'

export default defineEventHandler(async () => {
    try {
        const result = await dbMR.query(`
      SELECT
        maclaninterna,
        maclanesterna,
        imeimodem,
        numerosim,
        dataspedizione,
        ddtspedizione,
        stato,
        seriale,
        macwirelesslan,
        indirizzolan,
        range_dhcp,
        url_dyndns,
        client_vpn,
        server_vpn,
        root_password,
        note,
        sito,
        modello
      FROM public.mobilerouter
      ORDER BY seriale ASC
      LIMIT 100
    `)
        return result.rows
    } catch (error) {
        console.error('Errore query mobilerouter:', error)
        return createError({
            statusCode: 500,
            statusMessage: 'Errore durante la lettura dei mobile router',
        })
    }
})
