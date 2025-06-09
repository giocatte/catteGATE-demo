// server/api/mobilerouter/certificati/pending.get.ts
import { requireSuperAdmin } from '~/server/utils/auth'
import { getPendingRequests } from '~/server/utils/pendingCertificates'

export default defineEventHandler(async (event) => {
    await requireSuperAdmin(event)

    const pending = getPendingRequests()
    const result = []

    for (const [key, request] of pending) {
        result.push({
            CN: request.CN,
            auth: request.identification,
            type: request.type
        })
    }

    return result
})