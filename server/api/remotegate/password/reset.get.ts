import { getTenantDatabaseConnection } from '@/server/utils/db';
import { defineEventHandler, getQuery, createError } from 'h3';

export default defineEventHandler(async (event) => {
    const { token } = getQuery(event);

    if (!token || typeof token !== 'string') {
        throw createError({ statusCode: 400, statusMessage: 'Token mancante o non valido' });
    }
    const pool = await getTenantDatabaseConnection(event)
    const result = await pool.query(
        `
    SELECT username, expires_at
    FROM reset_token
    WHERE token = $1
    `,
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
});
