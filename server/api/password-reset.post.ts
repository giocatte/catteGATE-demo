import { sendResetEmail } from "@/server/utils/email";
import { randomUUID } from "crypto";
import pool from "@/server/utils/db";
import { z } from "zod";

const bodySchema = z.object({
    email: z.string().email(),
});

export default defineEventHandler(async (event) => {
    const body = await readBody(event);

    const result = bodySchema.safeParse(body);
    if (!result.success) {
        return sendError(event, createError({ statusCode: 400, statusMessage: "Email non valida" }));
    }

    const email = result.data.email;

    // 1. Trova lo username associato all'email
    const { rows: users } = await pool.query(
        `SELECT username FROM remotegate_it.utente WHERE email = $1 AND valido = true`,
        [email]
    );

    if (users.length === 0) {
        // per sicurezza, non diciamo se esiste o no
        return { success: true };
    }

    const username = users[0].username;

    // 2. Genera un token univoco
    const token = randomUUID();

    // 3. Salva o sovrascrivi il token nella tabella reset_token
    await pool.query(
        `INSERT INTO remotegate_it.reset_token (username, token, created_at)
     VALUES ($1, $2, NOW())
     ON CONFLICT (username) DO UPDATE SET token = EXCLUDED.token, created_at = EXCLUDED.created_at`,
        [username, token]
    );

    // 4. Invia email (implementazione a parte)
    await sendResetEmail(email, token);

    return { success: true };
});
