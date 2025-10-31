import jwt from 'jsonwebtoken'

export function signUser(
    user: { id: string; username: string; email: string, categoria: string, livello: number },
    JWT_SECRET: string
) {
    return jwt.sign(user, JWT_SECRET, { expiresIn: '4h' })
}

export function verifyUser(token: string, JWT_SECRET: string) {
    try {
        return jwt.verify(token, JWT_SECRET) as {
            id: string
            username: string
            email: string
            categoria: Categoria.Utente | Categoria.Amministratore | Categoria.SuperAmministratore
            livello: number
        }
    } catch (err) {
        return null
    }
}
