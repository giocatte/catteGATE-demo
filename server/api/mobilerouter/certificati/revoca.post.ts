// api/mobilerouter/certificati/revoca.post.ts
import { defineEventHandler, readBody } from 'h3'
import db from '~/server/utils/db'
import { requireSuperAdmin } from '@/server/utils/auth'

export default defineEventHandler(async (event) => {
    const user = await requireSuperAdmin(event)
    const body = await readBody(event)

    const serial = body.serial
    const cn = body.cn
    const isAdmin = body.isAdmin

    if (!serial || !cn || isAdmin === undefined) {
        throw createError({
            statusCode: 400,
            message: 'Parametri serial, cn e isAdmin obbligatori.'
        })
    }

    const tableName = isAdmin ? 'certificatifirmati_vpnamministrativa' : 'certificatifirmati'

    if (!/^[a-zA-Z0-9_]+$/.test(tableName)) {
        throw createError({ statusCode: 400, message: 'Nome tabella non valido.' })
    }

    const client = await db.connect()
    try {
        const res = await client.query(
            `UPDATE ${tableName} SET datarevoca = NOW() WHERE serial = $1 AND cn = $2`,
            [serial, cn]
        )
        client.release()

        return {
            message: `${res.rowCount} certificati revocati.`
        }
    } catch (err) {
        client.release()
        console.error('Errore durante revoca certificato:', err)
        throw createError({
            statusCode: 500,
            message: 'Errore durante la revoca del certificato.'
        })
    }
})
