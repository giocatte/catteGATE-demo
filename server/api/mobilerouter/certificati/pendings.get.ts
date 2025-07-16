import { defineEventHandler, getRouterParam, setResponseHeaders, send } from 'h3'
import { getTenantDatabaseConnection } from '~/server/utils/db'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    await requireSuperAdmin(event)

    try {
        const client = await getTenantDatabaseConnection(event)

        const res = await client.query(
            `SELECT cn, datarichiesta
	        FROM public.certificate_request;` //csr
        )
        client.release()

        return { certificati: res.rows }

    } catch (error: any) {
        console.error('Errore ottenimento certificati pendenti:', error.message || error)
        throw createError({ statusCode: 500, message: 'Errore durante estrazione certificati pendenti' })
    }

})