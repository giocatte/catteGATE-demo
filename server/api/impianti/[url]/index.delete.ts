// server/api/impianti/[url]/index.delete.ts
import { defineEventHandler, getRouterParam } from 'h3';
import { getUserFromPiniaSession } from '@/server/utils/auth';
import pool from '@/server/utils/db';

export default defineEventHandler(async (event) => {
  const user = await getUserFromPiniaSession(event);
  const url = getRouterParam(event, 'url');

  if (!user) {
    return sendError(event, createError({ statusCode: 401, message: 'Unauthorized' }));
  }

  if (user.categoria !== 'SuperAmministratore') {
    return sendError(event, createError({ statusCode: 403, message: 'Forbidden: insufficient permissions' }));
  }

  const client = await pool.connect();

  try {
    // 1. Verifica se ci sono utenti associati all'impianto
    const check = await client.query(
      `SELECT COUNT(*)::int AS total FROM tbr_utente_impianto WHERE urlimpianto = $1`,
      [url]
    );

    if (check.rows[0].total > 0) {
      return sendError(event, createError({
        statusCode: 409,
        message: 'Impossibile eliminare: ci sono utenti associati a questo impianto.'
      }));
    }

    // 2. Elimina l’impianto
    const result = await client.query(
      `DELETE FROM impianto WHERE url = $1`,
      [url]
    );

    if (result.rowCount === 0) {
      return sendError(event, createError({ statusCode: 404, message: 'Impianto non trovato' }));
    }

    return { success: true, message: 'Impianto eliminato' };
  } catch (err: any) {
    console.error('Errore durante eliminazione impianto:', err);
    return sendError(event, createError({ statusCode: 500, message: err.message }));
  } finally {
    client.release();
  }
});
