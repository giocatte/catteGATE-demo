import { defineEventHandler, readBody, createError } from 'h3'
import pool from '@/server/utils/db'
import bcrypt from "bcryptjs"

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const { token, password } = body

    if (!token || !password) {
        throw createError({ statusCode: 400, message: 'Token e password sono obbligatori' })
    }

    const client = await pool.connect()

    try {
        const { rows } = await client.query(
            `SELECT username, expires_at FROM password_reset_tokens WHERE token = $1`,
            [token]
        )

        if (rows.length === 0) {
            throw createError({ statusCode: 400, message: 'Token non valido' })
        }

        const { username, expires_at } = rows[0]

        if (new Date() > expires_at) {
            await client.query(`DELETE FROM password_reset_tokens WHERE token = $1`, [token])
            throw createError({ statusCode: 400, message: 'Token scaduto' })
        }

        const hashedPassword = await bcrypt.hash(password, 10)

        await client.query(
            `UPDATE utente SET password = $1 WHERE username = $2`,
            [hashedPassword, username]
        )

        await client.query(
            `DELETE FROM password_reset_tokens WHERE token = $1`,
            [token]
        )

        return { success: true }
    } catch (error) {
        throw createError({ statusCode: 500, message: 'Errore durante il reset della password' })
    } finally {
        client.release()
    }
})
