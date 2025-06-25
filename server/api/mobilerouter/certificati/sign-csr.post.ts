// server/api/mobilerouter/certificati/sign-csr.post.ts
import { requireSuperAdmin } from '~/server/utils/auth'
import pool from '~/server/utils/dbMR'

export default defineEventHandler(async (event) => {
    const { cn, approve } = await readBody(event)
    if (!cn) {
        throw createError({ statusCode: 400, statusMessage: 'CN mancante' })
    }

    await requireSuperAdmin(event)

    if (approve === true) {
        try {

            const formData = new FormData()
            formData.append('cn', cn)

            const res = await $fetch('http://172.21.1.7:8080/sign-csr/', {
                method: 'POST',
                body: formData
            })

            return { success: true, data: res }
        } catch (error: any) {
            console.error('Errore firma certificato pendente:', error.message || error)
            throw createError({ statusCode: 500, message: 'Errore durante la firma del certificato pendente' })
        }

    } else if (approve === false) {
        try {
            const client = await pool.connect()

            const res = await client.query(
                `DELETE FROM public.certificate_request
                WHERE cn=$1;`,
                [cn]
            )
            client.release()

            return { success: true }

        } catch (error: any) {
            console.error('Errore rifiuto certificato pendente:', error.message || error)
            throw createError({ statusCode: 500, message: 'Errore durante rifiuto certificato pendente' })
        }
    }
})