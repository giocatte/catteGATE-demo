// server/api/mobilerouter/logs.get.ts
import { defineEventHandler, getRouterParam } from 'h3'
import pool from '~/server/utils/db'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    await requireSuperAdmin(event)

    const query = getQuery(event)
    const filtro = query.filtro?.toString().toLowerCase() || ''

    const selectedSito = query.sito ? `${query.sito}.logaccessi` : 'public.logaccessi';
    const startDate = query.startDate as string || '1990-01-01'
    const endDate = query.endDate as string || '2500-12-31'

    const all = query.all === 'true'
    const page = all ? 1 : parseInt(query.page as string) || 1
    const perPage = all ? 99999 : parseInt(query.perPage as string) || 20
    const offset = all ? 0 : (page - 1) * perPage

    let idx = 1

    let from = '' as string

    if (selectedSito !== '') {
        from = selectedSito
        idx++
    }

    const client = await pool.connect()
    try {
        // Sanitize the table name (optional, but safer if it can be user-controlled)
        if (!/^[a-z0-9_.]+$/i.test(from)) {
            throw createError({
                statusCode: 400,
                message: 'Nome tabella non valido',
            })
        }

        const [dataResult, sitiResult, countResult] = await Promise.all([
            client.query(
                `SELECT id, username, esito, ip, useragent, username_ok, password_ok, bloccato, jsessionid, dataora
                FROM ${from}
                WHERE dataora <= $3 AND dataora >= $4
                ORDER BY dataora DESC
                LIMIT $1 OFFSET $2`,
                [perPage, offset, endDate, startDate]
            ),
            client.query(`SELECT * FROM elencositi ORDER BY schema_name ASC`),
            client.query(
                `SELECT COUNT(*) FROM ${from} WHERE dataora <= $1 AND dataora >= $2`,
                [endDate, startDate]
            )
        ])

        sitiResult.rows.push({ "schema_name": "public" })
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
    } finally {
        client.release()
    }
})