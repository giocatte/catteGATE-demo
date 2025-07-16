import { defineEventHandler } from 'h3'
import {getTenantDatabaseConnection} from '~/server/utils/db'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {

    const user = await requireSuperAdmin(event)
    const username = user.username
    const categoria = user.categoria

    const fields = ['stato', 'sito', 'modello']
    const result: Record<string, string[]> = {}

    const client = await getTenantDatabaseConnection(event)

    try {
        for (const field of fields) {
            const { rows } = await client.query(
                `SELECT DISTINCT ${field} FROM public.mobilerouter WHERE ${field} IS NOT NULL`
            )
            result[field] = rows
                .map((r) => r[field])
                .filter((v) => typeof v === 'string' && v.trim() !== '');
        }
        // console.log("autocomplete dispositivi:", result)
        return result
    } catch (err) {
        console.error('Errore autocomplete DB:', err)
        throw createError({ statusCode: 500, message: 'Errore database' })
    } finally {
        client.release()
    }
})
