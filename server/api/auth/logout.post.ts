// server/api/auth/logout.post.ts
import { defineEventHandler, readBody, getQuery, setCookie } from 'h3'
import { getTenantDatabaseConnection } from '~/server/utils/db'
import { getCurrentTenant } from '~/server/utils/db'
// import { requireUser } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  const body = await readBody(event)
  const query = getQuery(event)
  const username = query.username


  // const user = await requireUser(event)
  const usernameInSession = query.username

  if (!username) {
    return createError({
      statusCode: 400,
      statusMessage: "Username richiesto",
    });
  }

  const client = await getTenantDatabaseConnection(event)
  try {
    await client.query(
      "DELETE FROM sessione WHERE username = $1",
      [username]
    );

    if (username === usernameInSession) {
      // ❌ Rimuove il cookie 'user'
      setCookie(event, 'user', '', {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 0,
        expires: new Date(0),
      });

      // ❌ Rimuove il cookie 'sessionid'
      setCookie(event, 'sessionid', '', {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 0,
        expires: new Date(0),
      });

      // ❌ Rimuove il cookie 'plantKey_{tenant}'
      const tenant = getCurrentTenant(event)
      logger.info(`tenant: ${tenant}`)
      setCookie(event, `plantKey_${tenant}`, '', {
        httpOnly: true,
        secure: true,
        sameSite: 'lax',
        path: '/',
        maxAge: 0,
        expires: new Date(0),
      });
    }
    return { success: true, message: "Logout effettuato" }
  } catch (err) {
    console.error("Errore logout:", err)
    return createError({
      statusCode: 500,
      statusMessage: `Errore server logout: ${err}`,
    });
  } finally {
    client.release()
  }
})
