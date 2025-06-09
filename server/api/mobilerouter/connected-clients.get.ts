import { readFile } from 'fs/promises'
import { lookup } from 'dns/promises'

export default defineEventHandler(async (event) => {
    try {
        const clients = []

        // Leggi il file di log
        // const data = await readFile('/var/log/openvpn/status-impianti.log', 'utf8')
        const data = await readFile('C:/Users/GIOSUE CATTELAN/Documents/status-impianti.log', 'utf8')
        const lines = data.split('\n')

        // Parsa solo le righe CLIENT_LIST
        for (const line of lines) {
            if (line.startsWith('CLIENT_LIST,')) {
                try {
                    const parts = line.split(',')

                    if (parts.length >= 10) {
                        const commonName = parts[1]
                        const realAddress = parts[2]
                        const virtualAddress = parts[3]
                        const bytesReceived = parts[5]
                        const bytesSent = parts[6]
                        const connectedSince = parts[7]

                        // Risolvi hostname per l'indirizzo virtuale
                        let host
                        try {
                            const hostnames = await lookup(virtualAddress, { all: false })
                            host = hostnames.address || virtualAddress
                        } catch {
                            host = virtualAddress
                        }

                        const client = {
                            commonName,
                            realAddress: realAddress.split(':')[0], // Rimuovi porta
                            realPort: realAddress.split(':')[1] || '',
                            virtualAddress,
                            bytesReceived: parseInt(bytesReceived),
                            bytesSent: parseInt(bytesSent),
                            connectedSince,
                            host
                        }

                        clients.push(client)
                    }
                } catch (error) {
                    console.error('Errore processando client:', error)
                }
            }
        }

        return clients

    } catch (error) {
        throw createError({
            statusCode: 500,
            statusMessage: `Errore lettura file: ${error instanceof Error ? error.message : String(error)}`
        })
    }
})
