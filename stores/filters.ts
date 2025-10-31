// stores/filters.ts
import { defineStore } from 'pinia'

enum OnlineStatus {
    Tutti = "Tutti gli impianti",
    Connessi = "Connessi",
    Disconnessi = "Disconnessi"
}
enum OnlineStatusRouters {
    Tutti = "Tutti i routers",
    Connessi = "Connessi",
    Disconnessi = "Disconnessi"
}

export const useFiltersStore = defineStore('filters', {
    state: () => ({
        impianti: {
            nomeUrl: '',
            online: OnlineStatus.Tutti as OnlineStatus,
            tipoImpianto: [] as string[],
            cliente: [] as string[],
            commessa: [] as string[],
            stato: [] as string[]
        },
        utenti: {
            email: '',
            username: '',
            nome: '',
            cognome: '',
            societa: '',
            categoria: [] as string[]
        },
        dispositivi: {
            serialeMac: '',
            online: OnlineStatusRouters.Tutti as OnlineStatusRouters,
            stato: [] as string[],
            sito: [] as string[],
            pagina: 1
        },
        logsAccessi: {
            sito: '',
            generale: '',
            pagina: 1,
            pageSize: useDevice().isMobile ? 15 : 15,
            dateRange: { start: '', end: '' },
        },
        certificati: {
            serialeCN: '',
            pagina: 1,
            pageSize: useDevice().isMobile ? 15 : 15,
            paginaAdmin: 1,
            pageSizeAdmin: 5
        }
    }),
    actions: {
        resetFilters(section: 'impianti' | 'utenti' | 'dispositivi' | 'logsAccessi' | 'certificati') {
            switch (section) {
                case 'impianti':
                    this.impianti = { nomeUrl: '', online: OnlineStatus.Tutti, tipoImpianto: [], cliente: [], commessa: [], stato: [] }
                    break;
                case 'utenti':
                    this.utenti = { email: '', username: '', nome: '', cognome: '', societa: '', categoria: [] }
                    break;
                case 'dispositivi':
                    this.dispositivi = { serialeMac: '', online: OnlineStatusRouters.Tutti, stato: [], sito: [], pagina: 1 }
                    break;
                case 'logsAccessi':
                    this.logsAccessi = { sito: '', generale: '', pagina: 1, pageSize: useDevice().isMobile ? 15 : 15, dateRange: { start: '', end: '' } }
                    break;
                case 'certificati':
                    this.certificati = { serialeCN: '', pagina: 1, pageSize: useDevice().isMobile ? 15 : 15, paginaAdmin: 1, pageSizeAdmin: 5 }
                    break;

                default:
                    break;
            }
        }
    },
    // persist: true  // ✅ attiva la persistenza automatica
    persist: {
        storage: piniaPluginPersistedstate.sessionStorage()
        // paths: ['impianti', 'utenti']
    }
})
