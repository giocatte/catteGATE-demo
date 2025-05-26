// server/api/utenti/[username]/index.delete.ts
import { defineEventHandler, getRouterParam } from 'h3';
import { requireSuperAdmin } from '@/server/utils/auth';
import pool from '@/server/utils/db';

export default defineEventHandler(async (event) => {
  
  const user = await requireSuperAdmin(event)
  const username = user.username
  const categoria = user.categoria

  const url = getRouterParam(event, 'url');

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  if (user.categoria !== 'SuperAmministratore') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden: insufficient permissions' });
  }

  try {
    const result = await pool.query(
      `DELETE FROM utente WHERE username = $1`,
      [url]
    );

    return { success: true, message: 'Utente eliminato logicamente' };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.toString() : 'Errore in eliminazione a DB';
    throw createError({ statusCode: 500, message: 'Errore del server', statusMessage: errorMessage });
  }
});
