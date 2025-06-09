// server/utils/pendingCertificates.ts
export interface CertificateRequest {
    CN: string
    identification: string
    type: string
    // waitingSem non serve in ambiente web
}

// Map globale per mantenere le richieste pendenti
const pendingRequests = new Map<string, CertificateRequest>()

export function getPendingRequests(): Map<string, CertificateRequest> {
    return pendingRequests
}

export function addPendingRequest(cn: string, request: CertificateRequest) {
    pendingRequests.set(cn, request)
}

export function removePendingRequest(cn: string): boolean {
    return pendingRequests.delete(cn)
}