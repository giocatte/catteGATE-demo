import { defineEventHandler, getRouterParam } from 'h3';
import { requireSuperAdmin } from '@/server/utils/auth';
import { getTenantDatabaseConnection } from '@/server/utils/db';

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event);

  const url = getRouterParam(event, 'url');
  const query = getQuery(event);
  const maclaninterna = query.maclaninterna
  if (!maclaninterna) return
  const client = await getTenantDatabaseConnection(event)

  try {
    const check = await client.query(
      `SELECT COUNT(*)::int AS total FROM tbr_utente_impianto WHERE urlimpianto = $1`,
      [url]
    );

    if (check.rows[0].total > 0) {
      throw createError({
        statusCode: 409,
        message: 'Impossibile eliminare: ci sono utenti associati a questo impianto.'
      });
    }

    await client.query(`DELETE FROM impianto WHERE url = $1`, [url]);


    // ✅ Update stato mobilerouter nel DB master
    await client.query(
      `UPDATE public.mobilerouter
       SET stato = 'Disattivato' 
       WHERE maclaninterna = $1`,
      [maclaninterna]
    );

    return { success: true, message: 'Impianto eliminato' };
  } catch (err: any) {
    console.error('Errore durante eliminazione impianto:', err);
    throw createError({ statusCode: 500, message: err.message });
  } finally {
    client.release();
  }
});
