import { defineEventHandler } from 'h3'
import pool from '@/server/utils/dbMR'

export default defineEventHandler(async (event) => {
      const res = await getUserFromPiniaSession(event)
    
      let username, categoria = null
      if (res) {
        username = res.username
        categoria = res.categoria
      }
    
      if (!username || categoria != 'SuperAmministratore') {
        return createError({ statusCode: 401, statusMessage: "Non autorizzato" });
      }

    const fields = ['stato', 'sito', 'modello']
    const result: Record<string, string[]> = {}

    const client = await pool.connect()

    try {
        for (const field of fields) {
            const { rows } = await client.query(
                `SELECT DISTINCT ${field} FROM public.mobilerouter WHERE ${field} IS NOT NULL`
            )
            result[field] = rows.map((r) => r[field])
        }

        return result
    } catch (err) {
        console.error('Errore autocomplete DB:', err)
        throw createError({ statusCode: 500, message: 'Errore database' })
    } finally {
        client.release()
    }
})
