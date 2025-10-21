// server/utils/db.ts
import pg from "pg"
import { logger } from "./logger"

const config = useRuntimeConfig()

const pool = new pg.Pool({
  connectionString: config.DATABASE_URL,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 5000,
  max: 10
})

pool.on('error', (err) => {
  logger.error('🔥 Errore nel pool:', err);
});


logger.info("Pool PostgreSQL creato con connectionString:", config.DATABASE_URL)

// Configurazione schemi tenant
const TENANT_SCHEMAS = {
  'www': 'remotegate_it',
  '192': 'new',
  '127': 'new',
  // 'new': 'remotegate_it',
  'criomega': 'criomega_new',
  'clivet': 'clivet_new',
  'ferrari': 'ferrari_new',
  'mdservice': 'mdservice_new',
} as const

type TenantName = keyof typeof TENANT_SCHEMAS

export async function getTenantDatabaseConnection(event: any) {
  logger.debug("getTenantDatabaseConnection chiamata con host:", event.node.req.headers.host)

  try {
    const client = await pool.connect()
    logger.debug("Connessione al database acquisita dal pool.")

    try {
      const tenant = getCurrentTenant(event)
      logger.info("Tenant rilevato:", tenant)

      const schema = getSchemaForTenant(tenant)
      logger.info(`Schema da usare per tenant '${tenant}': ${schema}`)

      logger.debug(`Eseguo: SET search_path TO ${schema}, public`)
      await client.query(`SET search_path TO ${schema}, public`)
      logger.debug(`Schema impostato correttamente a: ${schema}`)

      return client
    } catch (error) {
      logger.error("Errore durante la configurazione della connessione tenant:", error)
      client.release()
      throw error
    }
  } catch (connectError) {
    logger.error("Errore durante la connessione db:", connectError)
    throw connectError
  }
}

export function getCurrentTenant(event: any): string {
  // console.log("getCurrentTenant headers:", event.node.req.headers)
  const headers = event.node.req.headers
  const tenant = headers['x-remotegate-tenant'] as string | undefined

  if (tenant) {
    logger.info(`Tenant rilevato da headers['x-remotegate-tenant']: ${tenant}`)
    if (tenant in TENANT_SCHEMAS) return TENANT_SCHEMAS[tenant as TenantName]
    return tenant.toLowerCase()
  }

  // fallback al vecchio sistema via sottodominio
  const host = headers.host || ''
  const subdomain = host.split('.')[0]

  if (!subdomain || subdomain === 'www' || subdomain === host) {
    return 'remotegate_it'
  }
  if (subdomain in TENANT_SCHEMAS) return TENANT_SCHEMAS[subdomain as TenantName]
  return subdomain.toLowerCase()
}


function getSchemaForTenant(tenant: string): string {
  if (tenant in TENANT_SCHEMAS) {
    logger.debug(`Tenant '${tenant}' mappato esplicitamente su schema '${TENANT_SCHEMAS[tenant as TenantName]}'`)
    return TENANT_SCHEMAS[tenant as TenantName]
  }

  logger.debug(`Tenant '${tenant}' non mappato: uso schema '${tenant}' come fallback`)
  return tenant
}

function isValidSchemaName(schema: string): boolean {
  const valid = /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(schema)
  logger.debug(`Validazione schema '${schema}': ${valid ? 'valido' : 'non valido'}`)
  return valid
}

export async function getTenantDatabaseConnectionSecure(event: any) {
  logger.debug("getTenantDatabaseConnectionSecure chiamata con host:", event.node.req.headers.host)

  const client = await pool.connect()
  logger.debug("Connessione al database acquisita dal pool (secure).")

  try {
    const tenant = getCurrentTenant(event)
    const schema = getSchemaForTenant(tenant)

    if (!isValidSchemaName(schema)) {
      const errMsg = `Nome schema non valido: ${schema}`
      logger.warn(errMsg)
      throw new Error(errMsg)
    }

    logger.debug(`Eseguo (secure): SET search_path TO "${schema}", public`)
    await client.query(`SET search_path TO "${schema}", public`)
    logger.debug(`Schema impostato correttamente (secure) a: ${schema}`)

    return client
  } catch (error) {
    logger.error("Errore durante la configurazione sicura della connessione tenant:", error)
    client.release()
    throw error
  }
}

export default pool
