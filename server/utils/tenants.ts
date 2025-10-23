// utils/tenants.ts

export const TENANT_SCHEMAS = {
  'www': 'remotegate_it',
  '192': 'new',
  '127': 'new',
  // 'new': 'remotegate_it',
  'criomega': 'criomega_new',
  'clivet': 'clivet_new',
  'ferrari': 'ferrari_new',
  'mdservice': 'mdservice_new',
} as const

export type TenantName = keyof typeof TENANT_SCHEMAS
