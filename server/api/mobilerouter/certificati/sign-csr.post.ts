// server/api/mobilerouter/certificati/sign-csr.post.ts
import { requireSuperAdmin } from '~/server/utils/auth'
import { getTenantDatabaseConnection } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
    const { approve, cn } = await readBody(event)
    if (!cn) {
        throw createError({ statusCode: 400, statusMessage: 'CN mancante' })
    }

    await requireSuperAdmin(event)

    if (approve === true) {
        try {
            const formData = new FormData()
            formData.append('cn', cn)

            const config = useRuntimeConfig()
            const endpoint = config.NODE_ENV === 'development' ? 'http://localhost:18080' : 'http://172.21.1.7:8080'
            const res = await $fetch<{ serial: number, status: string }>(`${endpoint}/sign-csr/`, {
                method: 'POST',
                body: formData
            })

            if (res.status === "ok") {
                const client = await getTenantDatabaseConnection(event)

                try {
                    const checkRes = await client.query(
                        `SELECT 1 FROM public.mobilerouter WHERE maclaninterna = $1`,
                        [cn]
                    )

                    if (checkRes.rowCount && checkRes.rowCount > 0) {
                        // Dispositivo già esistente → aggiornamento
                        await client.query(
                            `UPDATE public.mobilerouter
                             SET seriale = $2,
                                 stato = $3,
                                 client_vpn = $4,
                                 server_vpn = $5,
                                 modello = $6
                             WHERE maclaninterna = $1`,
                            [cn, "dainserire", "DaConfigurare", true, false, " "]
                        )
                    } else {
                        // Nuovo dispositivo → inserimento
                        await client.query(
                            `INSERT INTO public.mobilerouter (maclaninterna, seriale, stato, client_vpn, server_vpn, modello)
                             VALUES ($1, $2, $3, $4, $5, $6)`,
                            [cn, "dainserire", "DaConfigurare", true, false, " "]
                        )
                    }

                } catch (error: any) {
                    console.error('Errore gestione dispositivo mobileROUTER:', error.message || error)
                    throw createError({ statusCode: 500, message: `Errore durante inserimento/aggiornamento dispositivo mobileROUTER: ${error.message || error}` })
                } finally {
                    client.release()
                }

                return { success: true, data: res }

            } else {
                return { success: false, data: res }
            }

        } catch (error: any) {
            console.error('Errore firma certificato pendente:', error.message || error)
            throw createError({ statusCode: 500, message: `Errore durante la firma del certificato pendente: ${error.message || error}` })
        }

    } else if (approve === false) {
        const client = await getTenantDatabaseConnection(event)
        try {
            const res = await client.query(
                `DELETE FROM public.certificate_request
                 WHERE cn = $1`,
                [cn]
            )
            return { success: false, data: res }

        } catch (error: any) {
            console.error('Errore rifiuto certificato pendente:', error.message || error)
            throw createError({ statusCode: 500, message: 'Errore durante rifiuto certificato pendente' })
        } finally {
            client.release()
        }
    }
})
