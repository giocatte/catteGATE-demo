// composables/useTenant.ts
export const useTenant = () => {

  // Configurazione schemi tenant
  const TENANT_SCHEMAS = {
    'www': 'remotegate_it',
    '192': 'remotegate_it',
    '127': 'remotegate_it',
    // 'new': 'remotegate_it',
    // 'criomega_new': 'criomega',
    // 'clivet_new': 'clivet',
    // 'ferrari_new': 'ferrari',
    // 'mdservice_new': 'mdservice',
  } as const
  type TenantName = keyof typeof TENANT_SCHEMAS

  /**
   * Ottiene il tenant lato server (usando header o host)
   */
  const getServer = (): string => {
    if (!import.meta.server) return ''

    // console.debug('useTenant server side')
    const event = useRequestEvent()
    const headerTenant = event?.node.req.headers['x-remotegate-tenant'] as string | undefined

    if (headerTenant) {
      return headerTenant.toLowerCase() || 'remotegate_it'
    }

    // fallback opzionale basato su host
    // const host = event?.node.req.headers.host?.split('.')[0]
    // if (host && host in TENANT_SCHEMAS) return TENANT_SCHEMAS[host as TenantName]

    return ''
  }

  /**
   * Ottiene il tenant lato client (usando hostname)
   */
  const getClient = (): string => {
    if (!import.meta.client) return ''
    // console.debug('useTenant client side')

    const hostname = window.location.hostname
    // console.debug("hostname:", hostname)
    const prefix = hostname.split('.')[0]
    if (prefix in TENANT_SCHEMAS) {
      return TENANT_SCHEMAS[prefix as TenantName]
    }
    return prefix
  }

  /**
   * Stato condiviso tenant (SSR -> Client)
   */
  const tenant = useState<string>('tenant', () => {
    const serverTenant = getServer()
    if (serverTenant) return serverTenant
    return getClient()
  })

  return {
    tenant,
    getServer,
    getClient,
  }
}
