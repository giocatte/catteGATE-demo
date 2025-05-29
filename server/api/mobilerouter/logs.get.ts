// api/mobilerouter/dispositivi/[maclaninterna].get.ts
import { defineEventHandler, getRouterParam } from 'h3'
import dbMR from '@/server/utils/dbMR'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    const user = await requireSuperAdmin(event)
    const username = user.username
    const categoria = user.categoria

    const query = getQuery(event)
    const filtro = query.filtro?.toString().toLowerCase() || ''

    const selectedSito = query.sito ? `${query.sito}.logaccessi` : 'public.logaccessi';

    const page = parseInt(query.page as string) || 1
    const perPage = parseInt(query.perPage as string) || 20
    const offset = (page - 1) * perPage

    let idx = 1

    let from = '' as string

    if (selectedSito !== '') {
        from = selectedSito
        idx++
    }

    try {
        // Sanitize the table name (optional, but safer if it can be user-controlled)
        if (!/^[a-z0-9_.]+$/i.test(from)) {
            throw createError({
                statusCode: 400,
                message: 'Nome tabella non valido',
            })
        }

        const client = await dbMR.connect()

        const [dataResult, sitiResult, countResult] = await Promise.all([
            client.query(
                `SELECT id, username, esito, ip, useragent, username_ok, password_ok, bloccato, jsessionid, dataora
                FROM ${from}
                ORDER BY dataora DESC
                LIMIT $1 OFFSET $2`,
                [perPage, offset]
            ),
            client.query(`SELECT * FROM elencositi`),
            client.query(`SELECT COUNT(*) FROM ${from}`)
        ])

        client.release()

        const total = parseInt(countResult.rows[0].count)
        return {
            data: dataResult.rows,
            siti: sitiResult.rows,
            pagination: {
                page,
                perPage,
                total,
                totalPages: Math.ceil(total / perPage)
            }
        }
    } catch (err) {
        if (err instanceof Error) {
            console.error('Errore query logaccessi:', err.message)
        } else {
            console.error('Errore query logaccessi:', err)
        }
        throw createError({
            statusCode: 500,
            message: 'Errore durante la lettura dei logaccessi',
        })
    }
})