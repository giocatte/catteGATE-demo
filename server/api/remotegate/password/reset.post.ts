import { getTenantDatabaseConnection } from "@/server/utils/db";
import bcrypt from "bcryptjs";

export default defineEventHandler(async (event) => {
    const body = await readBody(event);
    const { token, password } = body;

    if (!token || !password) {
        return sendError(event, createError({ statusCode: 400, statusMessage: "Token e password richiesti" }));
    }

    // 1. Verifica token
    const pool = await getTenantDatabaseConnection(event)
    const result = await pool.query(
        `SELECT username, expires_at FROM reset_token WHERE token = $1`,
        [token]
    );

    if (result.rowCount === 0) {
        return sendError(event, createError({ statusCode: 400, statusMessage: "Token non valido" }));
    }

    const { username, expires_at } = result.rows[0];

    if (new Date(expires_at) < new Date()) {
        return sendError(event, createError({ statusCode: 400, statusMessage: "Token scaduto" }));
    }

    // 2. Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // 3. Aggiorna password utente
    await pool.query(
        `UPDATE utente SET password = $1 WHERE username = $2`,
        [hashedPassword, username]
    );

    // 4. Elimina token
    await pool.query(`DELETE FROM reset_token WHERE token = $1`, [token]);

    return { success: true };
});
