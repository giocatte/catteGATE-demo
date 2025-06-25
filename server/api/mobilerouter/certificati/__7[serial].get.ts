// server/api/mobilerouter/certificato/[serial].get.ts
import { defineEventHandler, getRouterParam, setResponseHeaders, send } from 'h3'
import pool from '@/server/utils/dbMR'
import { requireSuperAdmin } from '~/server/utils/auth'
import { Base64 } from 'js-base64'

export default defineEventHandler(async (event) => {
    await requireSuperAdmin(event)

    const serialParam = getRouterParam(event, 'serial')
    if (!serialParam) {
        throw createError({ statusCode: 400, message: 'Serial mancante' })
    }
   
    try {
        const serial = BigInt(serialParam)
        const client = await pool.connect()

        const result = await client.query(
            `SELECT certificate, cn FROM certificatifirmati WHERE serial = $1`,
            [serial]
        )

        client.release()

        if (result.rowCount === 0) {
            throw createError({ statusCode: 404, message: 'Certificato non trovato' })
        }

        const { certificate, cn } = result.rows[0]

        if (!certificate) {
            throw createError({ statusCode: 500, message: 'Certificato vuoto o non valido' })
        }

        const base64Cert = Base64.encode(certificate)
        const lines = base64Cert.match(/.{1,64}/g)?.join('\n') ?? ''
        const crtContent = `-----BEGIN CERTIFICATE-----\n${lines}\n-----END CERTIFICATE-----\n`

        // Imposta i corretti header per forzare il download come file .crt
        setResponseHeaders(event, {
            'Content-Type': 'application/x-x509-ca-cert',
            'Content-Disposition': `attachment; filename="${serialParam} - ${cn}.crt"`
        })

        return send(event, crtContent)
    } catch (err: any) {
        console.error('Errore scaricamento certificato:', err.message || err)
        throw createError({ statusCode: 500, message: 'Errore durante il download del certificato' })
    }
})
