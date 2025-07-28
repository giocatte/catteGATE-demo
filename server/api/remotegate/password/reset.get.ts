import { getTenantDatabaseConnection } from '@/server/utils/db';
import { defineEventHandler, getQuery, createError } from 'h3';

export default defineEventHandler(async (event) => {
    const { token } = getQuery(event);

    if (!token || typeof token !== 'string') {
        throw createError({ statusCode: 400, statusMessage: 'Token mancante o non valido' });
    }
    const client = await getTenantDatabaseConnection(event)
    try {
        const result = await client.query(
            `SELECT username, expires_at
            FROM remotegate_it.reset_token
            WHERE token = $1`,
            [token]
        );

        if (result.rowCount === 0) {
            throw createError({ statusCode: 404, statusMessage: 'Token non trovato' });
        }

        const { expires_at } = result.rows[0];
        if (new Date(expires_at) < new Date()) {
            throw createError({ statusCode: 410, statusMessage: 'Token scaduto' });
        }

        return { valid: true };

    } catch (error: any) {
        console.error(`Errore recupero token: ${error.message}`)
        throw createError({
            statusCode: 500,
            message: error.message || 'Errore nel recupero token.'
        })
    } finally { client.release() }
});
