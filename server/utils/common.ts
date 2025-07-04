// server/utils/common.ts

export class Common {
  /**
   * Determina il tenant corrente dal sottodominio
   */
  static getCurrentTenant(event: any): string {
    const host = event.node.req.headers.host || ''

    // Estrai il sottodominio (primo segmento prima del primo punto)
    const subdomain = host.split('.')[0]

    // Se non c'è sottodominio o è www, usa default
    if (!subdomain || subdomain === 'www' || subdomain === host || subdomain.includes('localhost')) {
      return 'remotegate_it'
    }
    // if (subdomain === 'criomega_new') {
    //   return 'criomega'
    // }

    return subdomain.toLowerCase()
  }

  /**
   * Verifica se un tenant è valido
   */
  static isValidTenant(tenant: string): boolean {
    return /^[a-zA-Z_][a-zA-Z0-9_]*$/.test(tenant)
  }

  /**
   * Ottiene l'URL base per un tenant
   */
  static getTenantBaseUrl(event: any, tenant?: string): string {
    const currentTenant = tenant || this.getCurrentTenant(event)
    const host = event.node.req.headers.host || ''
    const protocol = event.node.req.headers['x-forwarded-proto'] || 'http'

    if (currentTenant === 'default') {
      return `${protocol}://${host}`
    }

    // Se già contiene il sottodominio, restituisci così com'è
    if (host.startsWith(currentTenant + '.')) {
      return `${protocol}://${host}`
    }

    // Aggiungi il sottodominio
    return `${protocol}://${currentTenant}.${host}`
  }

  /**
   * Estrae informazioni tenant complete
   */
  static getTenantInfo(event: any) {
    const tenant = this.getCurrentTenant(event)
    const host = event.node.req.headers.host || ''
    const isDefault = tenant === 'default'

    return {
      name: tenant,
      host,
      isDefault,
      baseUrl: this.getTenantBaseUrl(event, tenant)
    }
  }
}