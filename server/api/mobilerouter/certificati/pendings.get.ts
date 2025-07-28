import { defineEventHandler, getRouterParam, setResponseHeaders, send } from 'h3'
import { getTenantDatabaseConnection } from '~/server/utils/db'
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
    await requireSuperAdmin(event)

    const client = await getTenantDatabaseConnection(event)
    try {

        const res = await client.query(
            `SELECT cn, datarichiesta
	        FROM public.certificate_request;` //csr
        )
        return { certificati: res.rows }

    } catch (error: any) {
        console.error('Errore ottenimento certificati pendenti:', error.message || error)
        throw createError({ statusCode: 500, message: 'Errore durante estrazione certificati pendenti' })
    } finally {
        client.release()
    }

})