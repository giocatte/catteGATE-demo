// server/api/utenti/[username]/index.delete.ts
import { defineEventHandler, getRouterParam } from 'h3';
import { requireSuperAdmin } from '@/server/utils/auth';
import { getTenantDatabaseConnection } from '@/server/utils/db';

export default defineEventHandler(async (event) => {

  const user = await requireSuperAdmin(event)

  const username = getRouterParam(event, 'username');

  if (!user) {
    throw createError({ statusCode: 401, statusMessage: 'Unauthorized' });
  }

  if (user.categoria !== 'SuperAmministratore') {
    throw createError({ statusCode: 403, statusMessage: 'Forbidden: insufficient permissions' });
  }
  const pool = await getTenantDatabaseConnection(event)
  try {
    const result = await pool.query(
      `DELETE FROM utente WHERE username = $1`,
      [username]
    );

    return { success: true, message: 'Utente eliminato' };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.toString() : 'Errore in eliminazione a DB';
    throw createError({ statusCode: 500, message: 'Errore del server', statusMessage: errorMessage });
  }
});
