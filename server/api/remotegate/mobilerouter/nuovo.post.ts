// server/api/mobilerouter/nuovo.post.ts
import { defineEventHandler } from 'h3';
import pool from '@/server/utils/db';

export default defineEventHandler(async () => {
  const client = await pool.connect();

  try {
    const result = await client.query(`
      SELECT maclaninterna, sito
      FROM public.mobilerouterpronti
      WHERE
        maclaninterna IS NOT NULL
        AND (
          sito IS NULL
          OR sito = ''
          OR sito = 'remotegate_it'
        )
      LIMIT 1
    `);

    if (result.rows.length === 0) {
      throw createError({
        statusCode: 404,
        message: 'Nessun mobilerouter disponibile con sito compatibile.',
      });
    }

    const row = result.rows[0];

    if (row.sito && row.sito !== 'remotegate_it' && row.sito !== '') {
      // FUTURO: gestione specifica per altri siti (es. "ferrari")
      console.warn(`Mobilerouter con sito "${row.sito}" escluso dalla selezione.`);
    }

    return { mac: row.maclaninterna };
  } catch (err: any) {
    console.error('Errore selezione mobilerouter:', err.message);
    throw createError({
      statusCode: 500,
      message: err.message || 'Errore durante il recupero del mobilerouter.',
    });
  } finally {
    client.release();
  }
});
