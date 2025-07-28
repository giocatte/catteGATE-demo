// server/api/mobilerouter/certificati/create-csr.post.ts
import { requireSuperAdmin } from '~/server/utils/auth'
import { getTenantDatabaseConnection } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const body = await readBody(event)
  const cn = body.cn

  if (!cn) {
    throw createError({ statusCode: 400, message: 'Parametro cn mancante!' })
  }

  const client = await getTenantDatabaseConnection(event)

  try {

    const queryRes = await client.query(`
    SELECT * FROM certificatifirmati
    WHERE cn = $1
      AND (
        (datarevoca IS NULL OR datarevoca > NOW())
        AND notafter > NOW()
      );
`, [cn])

    if (queryRes.rowCount && queryRes.rowCount > 0) {
      return { success: false, found: `Certificato firmato già presente per dispositivo con MAC LAN interno '${cn}'` }
    }

    const formData = new FormData()
    formData.append('cn', cn)

    const config = useRuntimeConfig()
    console.log("config.NODE_ENV:", config.NODE_ENV)
    const endpoint = config.NODE_ENV === 'development' ? 'http://localhost:18080' : 'http://172.21.1.7:8080'
    const res = await $fetch<{ csr: string, key: string }>(`${endpoint}/create-csr/`, {
      method: 'POST',
      body: formData
    })

    return {
      success: true,
      csr: res.csr,
      key: res.key
    }
  } catch (err: any) {
    console.error('Errore creazione certificato:', err.message || err)
    throw createError({ statusCode: 500, message: 'Errore durante la creazione del certificato' })
  } finally {
    client.release()
  }

})
