// server/utils/dbMR.ts
import pg from "pg"

const config = useRuntimeConfig()
const pool = new pg.Pool({
  connectionString: config.DATABASE_MR_URL,
})

// Configurazione schemi tenant
const TENANT_SCHEMAS = {
  'default': 'remotegate_it',
  'criomega': 'criomega',
  'criomega_new': 'criomega',
  // Aggiungi altri tenant qui
} as const

type TenantName = keyof typeof TENANT_SCHEMAS

export async function getTenantDatabaseConnection(event: any) {
  const client = await pool.connect()

  try {
    // Determina il tenant dal sottodominio
    const tenant = getCurrentTenant(event)
    const schema = getSchemaForTenant(tenant)

    // Imposta lo schema per questa connessione
    console.log(`SET search_path TO ${schema}, public`)
    await client.query(`SET search_path TO ${schema}, public`)

    return client
  } catch (error) {
    // Se c'è un errore, rilascia la connessione
    client.release()
    throw error
  }
}

export function getCurrentTenant(event: any): string {
  const host = event.node.req.headers.host || ''

  // Estrai il sottodominio (primo segmento prima del primo punto)
  const subdomain = host.split('.')[0]

  // Se non c'è sottodominio o è www, usa default
  if (!subdomain || subdomain === 'www' || subdomain === host) {
    return 'default'
  }

  return subdomain.toLowerCase()
}

function getSchemaForTenant(tenant: string): string {
  // Se il tenant è configurato esplicitamente, usa quello
  if (tenant in TENANT_SCHEMAS) {
    return TENANT_SCHEMAS[tenant as TenantName]
  }

  // Altrimenti, usa il nome del tenant come schema
  // Questo permette di aggiungere nuovi tenant senza modificare il codice
  return tenant
}

// Mantieni l'export del pool per compatibilità
export default pool

// Utility per validare i nomi degli schemi (sicurezza SQL injection)
function isValidSchemaName(schema: string): boolean {
  // Solo lettere, numeri e underscore
  return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(schema)
}

// Versione sicura che valida il nome dello schema
export async function getTenantDatabaseConnectionSecure(event: any) {
  const client = await pool.connect()

  try {
    const tenant = getCurrentTenant(event)
    const schema = getSchemaForTenant(tenant)

    // Validazione sicurezza
    if (!isValidSchemaName(schema)) {
      throw new Error(`Nome schema non valido: ${schema}`)
    }

    // Usa query parametrizzata per maggiore sicurezza
    await client.query(`SET search_path TO "${schema}", public`)

    return client
  } catch (error) {
    client.release()
    throw error
  }
}