// server/api/utenti/[username]/index.delete.ts
import { defineEventHandler, getRouterParam } from 'h3';
import { getUserFromPiniaSession } from '@/server/utils/auth';
import pool from '@/server/utils/db';

export default defineEventHandler(async (event) => {
  const user = await getUserFromPiniaSession(event);
  const url = getRouterParam(event, 'url');

  if (!user) {
    return sendError(event, createError({ statusCode: 401, message: 'Unauthorized' }));
  }

  if (user.ruolo !== 'SuperAdmin') {
    return sendError(event, createError({ statusCode: 403, message: 'Forbidden: insufficient permissions' }));
  }

  try {
    const result = await pool.query(
      `UPDATE utente SET deleted = 1 WHERE username = $1`,
      [url]
    );

    if (result.rowCount === 0) {
      return sendError(event, createError({ statusCode: 404, message: 'Utente non trovato' }));
    }

    return { success: true, message: 'Utente eliminato logicamente' };
  } catch (err) {
    return sendError(event, createError({ statusCode: 500, message: 'Errore del server', cause: err }));
  }
});
