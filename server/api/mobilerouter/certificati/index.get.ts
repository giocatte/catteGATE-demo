// api/mobilerouter/dispositivi/[maclaninterna].get.ts
import { defineEventHandler, getRouterParam } from 'h3'
import dbMR from '@/server/utils/dbMR'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    const user = await requireSuperAdmin(event)
    const username = user.username
    const categoria = user.categoria

    const query = getQuery(event)

    const page = parseInt(query.page as string) || 1
    const perPage = parseInt(query.perPage as string) || 20
    const offset = (page - 1) * perPage

    let idx = 1

    try {
        const client = await dbMR.connect()

        const [certificati, certAdmin, countCerts, countCertsAdmin] = await Promise.all([
            client.query(
                `SELECT serial, cn, notbefore, notafter, datarevoca
                FROM certificatifirmati
                ORDER BY serial
                LIMIT $1 OFFSET $2`,
                [perPage, offset]
            ),
            client.query(
                `SELECT serial, cn, notbefore, notafter, datarevoca
                FROM certificatifirmati_vpnamministrativa
                ORDER BY serial
                LIMIT $1 OFFSET $2`,
                [perPage, offset]
            ),
            client.query(`SELECT COUNT(*) FROM certificatifirmati`),
            client.query(`SELECT COUNT(*) FROM certificatifirmati_vpnamministrativa`)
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
        if (err instanceof Error) {
            console.error('Errore query certificatifirmati:', err.message)
        } else {
            console.error('Errore query certificatifirmati:', err)
        }
        throw createError({
            statusCode: 500,
            message: 'Errore durante la lettura dei certificatifirmati',
        })
    }
})