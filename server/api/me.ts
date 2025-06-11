import { requireUser } from '@/server/utils/auth'

export default defineEventHandler(async (event) => {
  try {
    const user = await requireUser(event)
    return {
      username: user.username,
      email: user.email,
      categoria: user.categoria,
    }
  } catch {
    // Se non autenticato restituisci 401 o null
    return null
  }
})
