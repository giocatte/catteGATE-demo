import { requireSuperAdmin } from "~/server/utils/auth"
import { getTenantDatabaseConnection } from "~/server/utils/db"

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const serialParam = getRouterParam(event, 'serial')
  if (!serialParam) {
    throw createError({ statusCode: 400, message: 'Serial mancante' })
  }

  const client = await getTenantDatabaseConnection(event)
  try {

    const result = await client.query(
      `SELECT serial, cn FROM certificatifirmati WHERE serial = $1`,
      [serialParam]
    )

    if (result.rowCount === 0) {
      throw createError({ statusCode: 404, message: 'Certificato non trovato' })
    }

    const { cn } = result.rows[0]


    const config = useRuntimeConfig()
    const endpoint = config.NODE_ENV === 'development' ? 'http://localhost:18080' : 'http://172.21.1.7:8080'
    const res = await fetch(`${endpoint}/get-certificate/${serialParam}`)

    const certificate = await res.text()
    // const base64Cert = Base64.encode(certificate)
    // const lines = base64Cert.match(/.{1,64}/g)?.join('\n') ?? ''
    // const crtContent = `-----BEGIN CERTIFICATE-----\n${lines}\n-----END CERTIFICATE-----\n`

    // Imposta i corretti header per forzare il download come file .crt
    setResponseHeaders(event, {
      'Content-Type': 'application/x-x509-ca-cert',
      'Content-Disposition': `attachment; filename="${serialParam !== '25' ? `${serialParam} - ` : ''}${cn}.crt"`
    })

    return send(event, certificate)

  } catch (err: any) {
    console.error('Errore scaricamento certificato:', err.message || err)
    throw createError({ statusCode: 500, message: 'Errore durante il download del certificato' })
  } finally {
    client.release()
  }
})
