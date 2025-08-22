// server/api/mobilerouter/certificati/get-ca.get.ts
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  try {
    const config = useRuntimeConfig()
    const endpoint = config.NODE_ENV === 'development' ? 'http://localhost:18080' : 'http://172.21.1.7:8080'
    const res = await fetch(`${endpoint}/get-ca`)

    const certificate = await res.text()

    // Imposta i corretti header per forzare il download come file .crt
    setResponseHeaders(event, {
      'Content-Type': 'application/x-x509-ca-cert',
      'Content-Disposition': `attachment; filename="RemoteGATE-Server_CA.crt"`
    })

    return send(event, certificate)

  } catch (err: any) {
    console.error('Errore scaricamento certificato:', err.message || err)
    throw createError({ statusCode: 500, message: 'Errore durante il download del certificato' })
  }

})
