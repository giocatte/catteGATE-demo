// server/api/password/reset-request.post.ts

import { z } from 'zod'
import { getTenantDatabaseConnection } from '@/server/utils/db'
import { randomUUID } from 'crypto'
import { sendResetPasswordEmail } from '@/server/utils/email'

const schema = z.object({
    email: z.string().email(),
})

export default defineEventHandler(async (event) => {
    const body = await readBody(event)
    const parsed = schema.safeParse(body)
    if (!parsed.success) {
        throw createError({ statusCode: 400, statusMessage: 'Email non valida', message: 'Email non valida' })
    }

    const { email } = parsed.data
    const pool = await getTenantDatabaseConnection(event)
    // 1. Verifica che l'utente esista
    const result = await pool.query(
        'SELECT username FROM utente WHERE email = $1 AND valido = true',
        [email]
    )

    if (result.rowCount === 0) {
        // Per sicurezza, non dire che l'email è inesistente
        return { success: true }
    }

    const username = result.rows[0].username

    // 1.5. Eliminazione di token generati precedentemente per lo stesso utente
    await pool.query(
        'DELETE FROM reset_token WHERE username = $1',
        [username]
    )


    // 2. Genera il token
    const token = randomUUID()
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60); // Oggetto Date JS

    // 3. Inserisce il token
    await pool.query(
        `INSERT INTO reset_token (username, token, expires_at)
     VALUES ($1, $2, $3)`,
        [username, token, expiresAt]
    )

    // 4. Invio email (per ora stampiamo il link)
    const resetLink = `http://localhost:3000/passwordReset?token=${token}`
    console.log(`Link reset per ${email}: ${resetLink}`)

    // Invio effettivo mail per reset password: 
    await sendResetPasswordEmail(email, resetLink)

    return { success: true }
})
