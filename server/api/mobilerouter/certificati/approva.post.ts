// server/api/mobilerouter/certificati/approve.post.ts
import { requireSuperAdmin } from '~/server/utils/auth'
import { removePendingRequest } from '~/server/utils/pendingCertificates'

export default defineEventHandler(async (event) => {
    const { cn } = await readBody(event)
    if (!cn) {
        throw createError({ statusCode: 400, statusMessage: 'CN mancante' })
    }

    await requireSuperAdmin(event)

    const removed = removePendingRequest(cn)
    if (!removed) {
        throw createError({ statusCode: 404, statusMessage: 'Certificato non trovato' })
    }

    return { success: true }
})