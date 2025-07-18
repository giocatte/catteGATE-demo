// server/api/remotegate/mobilerouter/nuovo.post.ts
import { defineEventHandler } from 'h3';
import { requireAdmin } from '@/server/utils/auth';
import { logger } from '@/server/utils/logger'
import { getTenantDatabaseConnection } from '~/server/utils/db';

export default defineEventHandler(async (event) => {
  logger.info("Arrivato in 'server/api/remotegate/mobilerouter/nuovo.post.ts':", true)

  await requireAdmin(event)
  const client = await getTenantDatabaseConnection(event)

  try {
    const result = await client.query(`
      SELECT maclaninterna, sito, seriale, maclanesterna
      FROM public.mobilerouterpronti
      WHERE maclaninterna IS NOT NULL
      AND sito IS NOT NULL AND sito <> ''
      AND maclaninterna NOT IN (SELECT i.idmobilerouter FROM impianto i)
      ORDER BY sito DESC
    `);

    logger.info("result:", result.rows)

    if (result.rows.length === 0) {
      throw createError({
        statusCode: 404,
        message: 'Nessun mobilerouter disponibile',
      });
    }

    return { routers: result.rows };
  } catch (err: any) {
    console.error('Errore selezione mobilerouter pronti:', err.message);
    throw createError({
      statusCode: 500,
      message: err.message || 'Errore durante il recupero dei mobilerouter pronti.',
    });
  } finally {
    client.release();
  }
});
