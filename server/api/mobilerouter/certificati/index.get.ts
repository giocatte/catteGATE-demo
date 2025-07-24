// api/mobilerouter/certificati/index.get.ts
import { defineEventHandler, getQuery } from 'h3'
import db from '~/server/utils/db'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    await requireSuperAdmin(event)
    const query = getQuery(event)

    const filtro = query.filtro?.toString() || ""
    const all = query.all === 'true'
    const page = all ? 1 : parseInt(query.page as string) || 1
    const perPage = all ? 99999 : parseInt(query.perPage as string) || 20
    const offset = all ? 0 : (page - 1) * perPage

    let conditions: string[] = []
    let values: any[] = []
    let idx = 1

    if (filtro) {
        conditions.push(`(certificatifirmati.cn::text ILIKE $${idx} OR certificatifirmati.serial::text ILIKE $${idx})`)
        values.push(`%${filtro}%`)
        idx++
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : ''

    const client = await db.connect()
    try {

        const [certificati, certAdmin, countCerts, countCertsAdmin] = await Promise.all([
            client.query(
                `SELECT serial, cn, notbefore, notafter, datarevoca
                 FROM certificatifirmati
                 ${whereClause}
                 ORDER BY serial
                 LIMIT $${idx} OFFSET $${idx + 1}`,
                [...values, perPage, offset]
            ),
            client.query(
                `SELECT serial, cn, notbefore, notafter, datarevoca
                 FROM certificatifirmati_vpnamministrativa
                 ORDER BY serial
                 LIMIT $1 OFFSET $2`,
                [perPage, offset]
            ),
            client.query(
                `SELECT COUNT(*) FROM certificatifirmati
                 ${whereClause}`,
                values
            ),
            client.query(
                `SELECT COUNT(*) FROM certificatifirmati_vpnamministrativa`
            )
        ])

        client.release()

        const totalCert = parseInt(countCerts.rows[0].count)
        const totalCertAdmin = parseInt(countCertsAdmin.rows[0].count)

        return {
            certificati: certificati.rows,
            certAdmin: certAdmin.rows,
            pagination: {
                page,
                perPage,
                totalCert,
                totalPages: Math.ceil(totalCert / perPage)
            },
            paginationAdmin: {
                page,
                perPage,
                totalCertAdmin,
                totalPages: Math.ceil(totalCertAdmin / perPage)
            }
        }
    } catch (err) {
        client.release()
        console.error('Errore query certificatifirmati:', err instanceof Error ? err.message : err)
        throw createError({
            statusCode: 500,
            message: 'Errore durante la lettura dei certificatifirmati',
        })
    }
})
