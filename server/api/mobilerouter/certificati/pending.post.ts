// server/api/mobilerouter/certificati/pending.get.ts
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {

    await requireSuperAdmin(event)

    const cn = getRouterParam(event, 'cn')
    const res = await $fetch(`http://172.21.1.7:8080/create-csr/`, { params: { cn: '000000' }, method: 'POST' })
    const cert = await res
    return cert
})