// server/api/remotegate/grantUrl.get.ts
import { defineEventHandler, getQuery, getCookie, setCookie, createError, sendRedirect, deleteCookie } from 'h3'
import { v4 as uuidv4 } from 'uuid'
import { Base64 } from 'js-base64'
import { getTenantDatabaseConnection } from '~/server/utils/db'
import { Common } from '~/server/utils/common'
import { logger } from '~/server/utils/logger'
import { requireUser } from '~/server/utils/auth'
import { QueryResult } from 'pg'

const SELECT_VISIBILITA_IMPIANTO = `
  SELECT urlimpianto, impianto.loginuser, impianto.loginpassword, impianto.percorsoiniziale
  FROM tbr_utente_impianto
  INNER JOIN impianto ON impianto.url = tbr_utente_impianto.urlimpianto
  WHERE username = $1 AND urlimpianto = $2
`
const SELECT_VISIBILITA_IMPIANTO_ADMIN = `
  SELECT url, impianto.loginuser, impianto.loginpassword, impianto.percorsoiniziale
  FROM impianto
  WHERE url = $1
`

const SELECT_SESSIONE_ATTIVA = `
  SELECT * FROM sessioniattive
  WHERE cookieid = $1 AND urlimpianto = $2
`

const INSERT_SESSIONE = `
  INSERT INTO sessione (cookieid, jsessionid, username, urlimpianto, scadenza, loginstringbase64)
  VALUES ($1, $2, $3, $4, NOW() + INTERVAL '4 hours', $5)
`

export default defineEventHandler(async (event) => {
    logger.info('=== GRANT URL START ===')

    const user = await requireUser(event)
    const sessionId = user.id;
    logger.info(`User: ${user.username}, SessionID: ${sessionId}, Categoria: ${user.categoria}`)

    const query = getQuery(event)
    const url = query.url as string
    if (!url) throw createError({ statusCode: 400, message: 'Manca parametro url' })

    // Parsing URL - gestione localhost
    const serverName = event.node.req.headers.host || ''
    logger.info(`ServerName: ${serverName}`)
    logger.info(`URL ricevuto: ${url}`)

    // Se siamo in localhost, usa un pattern diverso
    let rootDomain, urlPattern
    if (process.env.NODE_ENV === 'development') {
        rootDomain = '.remotegate.it'
        urlPattern = /(http:\/\/|https:\/\/)?(.*?)\.remotegate\.it(.*)?/
        logger.info('Modalità DEVELOPMENT - usando pattern remotegate.it')
    } else {
        rootDomain = '.' + serverName.replace(/.*\.(?=.*\.)/, '')
        urlPattern = new RegExp(`(http://|https://)?(.*?)${rootDomain.replace('.', '\\.')}(.*?)`)
        logger.info('Modalità PRODUZIONE')
    }


    logger.info(`RootDomain calcolato: ${rootDomain}`)
    logger.info(`Pattern regex: ${urlPattern}`)

    const match = url.match(urlPattern)
    logger.info(`Match result: ${JSON.stringify(match)}`)

    if (!match) {
        logger.error(`URL parsing failed per: ${url}`)
        throw createError({ statusCode: 400, statusMessage: `URL non valido: ${url}` })
    }

    const metodoAccesso = match[1] || 'http://'
    const dominio = match[2]
    let path = match[3] || ''

    logger.info(`Parsed components:`)
    logger.info(`- metodoAccesso: ${metodoAccesso}`)
    logger.info(`- dominio: ${dominio}`)
    logger.info(`- path: ${path}`)

    if (!dominio || dominio.length === 0) {
        logger.error(`Dominio vuoto dopo parsing`)
        throw createError({ statusCode: 500, statusMessage: 'Errore nei parametri!' })
    }

    const cookieName = `plantKey_${Common.getCurrentTenant(event)}`
    const cookieValue = getCookie(event, cookieName)

    logger.info(`Cookie:`)
    logger.info(`- Nome: ${cookieName}`)
    logger.info(`- Valore: ${cookieValue || 'NON PRESENTE'}`)

    const client = await getTenantDatabaseConnection(event)
    try {
        await client.query('BEGIN')
        logger.info('Transazione DB iniziata')

        // Verifica cookie attivo
        if (cookieValue) {
            logger.info('Verifico cookie esistente...')
            const res = await client.query(SELECT_SESSIONE_ATTIVA, [cookieValue, dominio])
            const sessioneAttiva = res.rows[0]

            logger.info(`Query sessione attiva - Righe trovate: ${res.rows.length}`)
            if (sessioneAttiva) {
                logger.info(`Sessione trovata: jsessionid=${sessioneAttiva.jsessionid}, expected=${sessionId}`)
                if (sessioneAttiva.jsessionid === sessionId) {
                    logger.info(`✅ Sessione già attiva - user: ${user.username} dominio: ${dominio}`)
                    await client.query('COMMIT')
                    const finalUrl = `${metodoAccesso}${dominio}${rootDomain}${path}`
                    logger.info(`Redirect a: ${finalUrl}`)
                    return renderRedirectPage(event, finalUrl)
                } else {
                    logger.error(`❌ Cookie duplicato! Current: ${sessioneAttiva.jsessionid}, Expected: ${sessionId}`)
                    throw new Error('Cookie chiave duplicato su un altro client!')
                }
            } else {
                logger.info('Nessuna sessione attiva trovata per questo cookie')
            }
        } else {
            logger.info('Nessun cookie presente')
        }

        // Verifica autorizzazione utente per impianto
        logger.info(`Verifico autorizzazioni per user: ${user.username}, dominio: ${dominio}`)
        let res: QueryResult
        if (user.categoria === 'Utente') res = await client.query(SELECT_VISIBILITA_IMPIANTO, [user.username, dominio])
        else res = await client.query(SELECT_VISIBILITA_IMPIANTO_ADMIN, [dominio])
        let row = res.rows[0]

        logger.info(`Query autorizzazioni - Righe trovate: ${res.rows.length}`)
        if (res.rows.length > 0) {
            logger.info(`Autorizzazione trovata: ${JSON.stringify(row)}`)
        }

        if (!row) {
            logger.info(`Nessuna autorizzazione diretta. Categoria utente: ${user.categoria}`)
            if (user.categoria === 'Utente') {
                logger.error('❌ Utente non autorizzato')
                await client.query('ROLLBACK')
                throw createError({ statusCode: 403, statusMessage: 'Accesso non autorizzato' })
            }
            // Amministratore -> verifica se esiste impianto
            logger.info('Admin: verifico esistenza impianto...')
            const impiantoRes = await client.query('SELECT loginuser, loginpassword, percorsoiniziale FROM impianto WHERE url = $1', [dominio])
            const impiantoRow = impiantoRes.rows[0]
            logger.info(`Query impianto - Righe trovate: ${impiantoRes.rows.length}`)

            if (!impiantoRow) {
                logger.error('❌ Impianto non trovato')
                await client.query('ROLLBACK')
                throw createError({ statusCode: 403, statusMessage: 'Impianto non trovato' })
            }
            row = {
                urlimpianto: dominio,
                ...impiantoRow,
            }
            logger.info(`Admin: impianto trovato: ${JSON.stringify(row)}`)
        }

        const newCookieValue = cookieValue || uuidv4()
        if (!path || path.length === 0) {
            path = row.percorsoiniziale || ''
            logger.info(`Path impostato da DB: ${path}`)
        }

        const loginuser = row.loginuser
        const loginpassword = row.loginpassword
        const loginStringBase64 = loginuser
            ? Base64.encode(`${loginuser}:${loginpassword}`)
            : null

        logger.info(`Preparazione sessione:`)
        logger.info(`- Cookie: ${newCookieValue}`)
        logger.info(`- SessionID: ${sessionId}`)
        logger.info(`- Username: ${user.username}`)
        logger.info(`- Dominio: ${dominio}`)
        logger.info(`- LoginUser: ${loginuser || 'NON PRESENTE'}`)
        logger.info(`- Base64: ${loginStringBase64 ? 'PRESENTE' : 'NON PRESENTE'}`)

        // FIX: Usa dominio invece di url come nel codice Java
        const insertResult = await client.query(INSERT_SESSIONE, [
            newCookieValue,
            sessionId,
            user.username,
            dominio, // <-- Questo era il problema principale
            loginStringBase64
        ])

        logger.info(`Insert sessione - Righe inserite: ${insertResult.rowCount}`)

        await client.query('COMMIT')
        logger.info('✅ Transazione committata')

        const allCookies = parseCookies(event)
        for (const key in allCookies) {
            if (key.startsWith('plantKey_')) {
                deleteCookie(event, key, { domain: rootDomain, path: '/' })
            }
        }

        // Set del cookie
        setCookie(event, cookieName, newCookieValue, {
            domain: rootDomain,
            path: '/',
            maxAge: 4 * 60 * 60,
            httpOnly: false,
        })

        logger.info(`Cookie settato: ${cookieName}=${newCookieValue} su dominio ${rootDomain}`)

        const finalUrl = `${metodoAccesso}${dominio}${rootDomain}${path}`
        logger.info(`✅ Redirect finale a: ${finalUrl}`)
        logger.info('=== GRANT URL SUCCESS ===')

        // return renderRedirectPage(event, finalUrl)

        // 🔧 Nuova versione renderRedirectPage: con rimozione di tutti i cookie "plantKey_"
        return renderRedirectPageWithCleanup(event, finalUrl, cookieName, newCookieValue)

    } catch (err) {
        await client.query('ROLLBACK')
        logger.error('❌ ERRORE durante il grant impianto:')
        if (err && typeof err === 'object') {
            logger.error(`Error name: ${(err as any).name}`)
            logger.error(`Error message: ${(err as any).message}`)
            logger.error(`Error stack: ${(err as any).stack}`)
        } else {
            logger.error(`Errore sconosciuto: ${String(err)}`)
        }
        logger.error('=== GRANT URL ERROR ===')
        throw createError({ statusCode: 500, statusMessage: 'Errore interno del server' })
    } finally {
        client.release()
        logger.info('Connessione DB rilasciata')
    }
})

function renderRedirectPage(event: any, targetUrl: string) {
    event.node.res.setHeader('Content-Type', 'text/html')
    return `<html><head><script type="text/javascript">window.location = "${targetUrl}";</script></head><body><a href="${targetUrl}">Accedi</a></body></html>`
}

function renderRedirectPageWithCleanup(event: any, targetUrl: string, cookieName: string, cookieValue: string) {
    event.node.res.setHeader('Content-Type', 'text/html')
    const html = `
    <html>
      <head>
        <script type="text/javascript">
          // 🔹 Rimuove tutti i cookie plantKey_ nel dominio corrente
          document.cookie.split(';').forEach(c => {
            const [name] = c.trim().split('=');
            if (name.startsWith('plantKey_')) {
              document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
            }
          });
          // 🔹 Imposta il nuovo cookie
          document.cookie = "${cookieName}=${cookieValue}; path=/;";
          // 🔹 Redirect alla pagina finale
          window.location = "${targetUrl}";
        </script>
      </head>
      <body>
        <p>Reindirizzamento in corso...</p>
        <a href="${targetUrl}">Clicca qui se non vieni reindirizzato automaticamente</a>
      </body>
    </html>`
    return html
}
