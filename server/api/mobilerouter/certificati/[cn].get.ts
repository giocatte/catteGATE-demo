import { requireSuperAdmin } from "~/server/utils/auth"
import pool from "~/server/utils/dbMR"
import { Base64 } from 'js-base64'

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const cnParam = getRouterParam(event, 'cn')
  if (!cnParam) {
    throw createError({ statusCode: 400, message: 'Serial mancante' })
  }

  try {
    // const cn = BigInt(cnParam)
    const client = await pool.connect()

    const result = await client.query(
      `SELECT certificate, serial FROM certificatifirmati WHERE cn = $1`,
      [cnParam]
    )

    client.release()

    if (result.rowCount === 0) {
      throw createError({ statusCode: 404, message: 'Certificato non trovato' })
    }

    const { serial } = result.rows[0]

    const res = await fetch(`http://172.21.1.7:8080/get-certificate/${serial}`)
    // const res = await fetch(`http://172.21.1.7:8080/get-certificate/${serial}`)
    // const cert = await res.text()
    // return cert

    const certificate = await res.text()
    const base64Cert = Base64.encode(certificate)
    const lines = base64Cert.match(/.{1,64}/g)?.join('\n') ?? ''
    const crtContent = `-----BEGIN CERTIFICATE-----\n${lines}\n-----END CERTIFICATE-----\n`

    // Imposta i corretti header per forzare il download come file .crt
    setResponseHeaders(event, {
      'Content-Type': 'application/x-x509-ca-cert',
      'Content-Disposition': `attachment; filename="${serial} - ${cnParam}.crt"`
    })

    return send(event, crtContent)

  } catch (err: any) {
    console.error('Errore scaricamento certificato:', err.message || err)
    throw createError({ statusCode: 500, message: 'Errore durante il download del certificato' })
  }
})
