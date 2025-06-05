// server/api/mobilerouter/certificati/[serial]/approva.post.ts
import dbMR from '@/server/utils/dbMR'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    const serial = event.context.params?.serial
    if (!serial) {
        throw createError({ statusCode: 400, statusMessage: 'Serial mancante' })
    }

    const user = await requireSuperAdmin(event)
    const username = user.username

    try {
        const client = await dbMR.connect()

        // Aggiorna il campo "approvato" nella tabella delle richieste certificati
        const result = await client.query(
            `UPDATE certificatifirmati_pendenti
       SET approvato = TRUE,
           approvatore = $1,
           dataapprovazione = NOW()
       WHERE serial = $2`,
            [username, serial]
        )

        client.release()

        if (result.rowCount === 0) {
            throw createError({ statusCode: 404, statusMessage: 'Certificato non trovato o già approvato' })
        }

        return { success: true }
    } catch (err) {
        console.error('Errore approvazione certificato:', err)
        throw createError({
            statusCode: 500,
            statusMessage: 'Errore durante l\'approvazione del certificato'
        })
    }
})
