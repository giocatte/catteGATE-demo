// server/api/mobilerouter/dispositivi/index.get.ts
import { defineEventHandler, getQuery } from 'h3'
import db from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  // const user = await requireUser(event)
  // const username = user.username
  // const categoria = user.categoria

  const query = getQuery(event)
  const filtro = query.filtro?.toString().toLowerCase() || ''

  const onlineRouter = String(query.online) || ""
  const selectedStati = query.stato ? Array.isArray(query.stato) ? query.stato : [query.stato] : [];
  const selectedSiti = query.sito ? Array.isArray(query.sito) ? query.sito : [query.sito] : [];
  const selectedMACi = query.maclani ? Array.isArray(query.maclani) ? query.maclani : [query.maclani] : [];

  const page = parseInt(query.page as string) || 1
  // console.log("pages number:", page)
  const perPage = parseInt(query.perPage as string) || 20
  const offset = (page - 1) * perPage

  let conditions: string[] = []
  let values: any[] = []
  let idx = 1

  if (filtro) {
    conditions.push(`(
      LOWER(seriale) LIKE $${idx} OR
      LOWER(modello) LIKE $${idx} OR
      LOWER(maclaninterna) LIKE $${idx}
    )`)
    values.push(`%${filtro}%`)
    idx++
  }

  if (onlineRouter.length) {
    if (onlineRouter === "Connessi") conditions.push(`ip_vpn IS NOT NULL AND ip_vpn <> ''`)
    else if (onlineRouter === "Disconnessi") conditions.push(`ip_vpn IS NULL OR ip_vpn = ''`)
  }
  if (selectedStati.length > 0) {
    conditions.push(`stato = ANY($${idx}::statomobilerouter[])`)
    values.push(selectedStati)
    idx++
  }
  if (selectedSiti.length > 0) {
    conditions.push(`sito = ANY($${idx}::text[])`)
    values.push(selectedSiti)
    idx++
  }
  if (selectedMACi.length > 0) {
    conditions.push(`maclaninterna = ANY($${idx}::text[])`)
    values.push(selectedMACi)
    idx++
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

  const client = await db.connect()
  try {

    const [dataResult, countResult] = await Promise.all([
      client.query(
        `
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
          modello,
          ip_vpn,
          inizio_collegamento
        FROM public.mobilerouter
        ${whereClause}
        ORDER BY seriale ASC
        LIMIT $${idx} OFFSET $${idx + 1}
        `,
        [...values, perPage, offset]
      ),

      client.query(
        `SELECT COUNT(*) FROM public.mobilerouter ${whereClause}`,
        values
      ),
    ])

    const total = parseInt(countResult.rows[0].count)

    return {
      data: dataResult.rows,
      pagination: {
        page,
        perPage,
        total,
        totalPages: Math.ceil(total / perPage),
      },
    }
  } catch (err) {
    console.error('Errore query mobilerouter:', err)
    throw createError({
      statusCode: 500,
      message: 'Errore durante la lettura dei mobile router',
    })
  } finally {
    client.release()
  }
})
