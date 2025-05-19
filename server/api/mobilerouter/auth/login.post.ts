import { z } from 'zod'
import { createError, H3Event, readBody, setCookie } from 'h3'
import jwt from 'jsonwebtoken'

// Schema per validazione input
const LoginSchema = z.object({
    username: z.string(),
    password: z.string(),
})

export default defineEventHandler(async (event: H3Event) => {
    const body = await readBody(event)

    const parsed = LoginSchema.safeParse(body)
    if (!parsed.success) {
        throw createError({ statusCode: 400, statusMessage: 'Invalid body' })
    }

    const { username, password } = parsed.data

    // TODO: sostituisci con query al tuo DB reale
    if (username !== 'admin' || password !== 'admin') {
        throw createError({ statusCode: 401, statusMessage: 'Credenziali errate' })
    }

    const token = jwt.sign({ username, ruolo: 'Admin' }, 'supersegreto', {
        expiresIn: '1h',
    })

    setCookie(event, 'auth_token_mr', token, {
        httpOnly: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 3600,
    })

    return { message: 'Login ok', ruolo: 'Admin' }
})
