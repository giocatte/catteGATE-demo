// server/api/utenti/[username]/index.delete.ts
import { defineEventHandler, getRouterParam } from 'h3';
import { requireSuperAdmin } from '@/server/utils/auth';
import { getTenantDatabaseConnection } from '@/server/utils/db';

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const username = getRouterParam(event, 'username');
  if (!username) return createError({ statusCode: 400, statusMessage: 'Username mancante!' })

  const client = await getTenantDatabaseConnection(event)
  try {
    const result = await client.query(
      `DELETE FROM utente WHERE username = $1`,
      [username]
    );

    return { success: true, message: 'Utente eliminato' };
  } catch (err: any) {
    console.error('Errore durante eliminazione utente:', err);
    return createError({ statusCode: 500, statusMessage: err.message });
  } finally { client.release() }
});
