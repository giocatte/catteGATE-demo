// server/api/remotegate/grantUrl.get.ts
import { defineEventHandler, getQuery, getCookie, setCookie, createError, sendRedirect } from 'h3'
import { v4 as uuidv4 } from 'uuid'
import { Base64 } from 'js-base64'
import { getTenantDatabaseConnection } from '~/server/utils/dbMR'
import { Common } from '~/server/utils/common'
import { logger } from '~/server/utils/logger'
import { requireAdmin } from '~/server/utils/auth'

const SELECT_VISIBILITA_IMPIANTO = `
  SELECT urlimpianto, impianto.loginuser, impianto.loginpassword, impianto.percorsoiniziale
  FROM tbr_utente_impianto
  INNER JOIN impianto ON impianto.url = tbr_utente_impianto.urlimpianto
  WHERE username = $1 AND urlimpianto = $2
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
    const user = await requireAdmin(event)
    const sessionId = user.id;

    const query = getQuery(event)
    const url = query.url as string
    if (!url) throw createError({ statusCode: 400, message: 'Manca parametro url' })

    // Parsing URL - gestione localhost
    const serverName = event.node.req.headers.host || ''
    console.log("ServerName:", serverName)
    console.log("URL ricevuto:", url)

    // Se siamo in localhost, usa un pattern diverso
    let rootDomain, urlPattern
    if (serverName.includes('localhost')) {
        // In localhost, simula il comportamento con remotegate.it
        rootDomain = '.remotegate.it'
        urlPattern = /(http:\/\/|https:\/\/)?(.*?)\.remotegate\.it(.*)?/
    } else {
        rootDomain = '.' + serverName.replace(/.*\.(?=.*\.)/, '')
        urlPattern = new RegExp(`(http://|https://)?(.*?)${rootDomain.replace('.', '\\.')}(.*?)`)
    }

    const match = url.match(urlPattern)
    console.log("Match result:", match)

    if (!match) {
        throw createError({ statusCode: 400, statusMessage: `URL non valido: ${url}` })
    }

    const metodoAccesso = match[1] || 'http://'
    const dominio = match[2]
    let path = match[3] || ''

    if (!dominio || dominio.trim() === '') {
        throw createError({ statusCode: 500, statusMessage: 'Errore nei parametri!' })
    }

    const cookieName = `plantKey_${Common.getCurrentTenant(event)}`
    const cookieValue = getCookie(event, cookieName)

    const client = await getTenantDatabaseConnection(event)
    try {
        await client.query('BEGIN')

        // Verifica cookie attivo
        if (cookieValue) {
            const res = await client.query(SELECT_SESSIONE_ATTIVA, [cookieValue, dominio])
            const sessioneAttiva = res.rows[0]

            if (sessioneAttiva) {
                if (sessioneAttiva.jsessionid === sessionId) {
                    logger.debug(`Grant: sessione già attiva - user: ${user.username} dominio: ${dominio}`)
                    await client.query('COMMIT')
                    return renderRedirectPage(event, `${metodoAccesso}${dominio}${rootDomain}${path}`)
                } else {
                    throw new Error('Cookie chiave duplicato su un altro client!')
                }
            }
        }

        // Verifica autorizzazione utente per impianto
        const res = await client.query(SELECT_VISIBILITA_IMPIANTO, [user.username, dominio])
        let row = res.rows[0]

        if (!row) {
            if (user.categoria === 'Utente') {
                await client.query('ROLLBACK')
                throw createError({ statusCode: 403, statusMessage: 'Accesso non autorizzato' })
            }
            // Amministratore -> verifica se esiste impianto
            const impiantoRes = await client.query('SELECT loginuser, loginpassword, percorsoiniziale FROM impianto WHERE url = $1', [dominio])
            const impiantoRow = impiantoRes.rows[0]
            if (!impiantoRow) {
                await client.query('ROLLBACK')
                throw createError({ statusCode: 403, statusMessage: 'Impianto non trovato' })
            }
            row = {
                urlimpianto: dominio,
                ...impiantoRow,
            }
        }

        const newCookieValue = cookieValue || uuidv4()
        if (!path || path.trim() === '') {
            path = row.percorsoiniziale || ''
        }

        const loginuser = row.loginuser
        const loginpassword = row.loginpassword
        const loginStringBase64 = loginuser
            ? Base64.encode(`${loginuser}:${loginpassword}`)
            : null

        // FIX: Usa dominio invece di url come nel codice Java
        await client.query(INSERT_SESSIONE, [
            newCookieValue,
            sessionId,
            user.username,
            dominio, // <-- Questo era il problema principale
            loginStringBase64
        ])

        await client.query('COMMIT')

        // Set del cookie
        setCookie(event, cookieName, newCookieValue, {
            domain: rootDomain,
            path: '/',
            maxAge: 4 * 60 * 60,
            httpOnly: false,
        })

        return renderRedirectPage(event, `${metodoAccesso}${dominio}${rootDomain}${path}`)

    } catch (err) {
        await client.query('ROLLBACK')
        logger.error('Errore durante il grant impianto:', err)
        throw createError({ statusCode: 500, statusMessage: 'Errore interno del server' })
    } finally {
        client.release()
    }
})

function renderRedirectPage(event: any, targetUrl: string) {
    event.node.res.setHeader('Content-Type', 'text/html')
    return `<html><head><script type="text/javascript">window.location = "${targetUrl}";</script></head><body><a href="${targetUrl}">Accedi</a></body></html>`
}