// composables/navigationItems.client.ts
import type { NavigationMenuItem } from '@nuxt/ui'
import { useUserStore } from '~/stores/user'


export function getNavigationItems(emit: (event: "close", ...args: any[]) => void) {

    const user = useUserStore()
    const route = useRoute()
    const routeSplits = route.fullPath.split('/')

    const handleSelect = (lo: boolean = false) => {
        emit('close')
        if (lo === true) user.clearUser()
    }

    if (user.isSuperAdmin) {
        return [
            {
                label: "Impianti",
                icon: 'lucide:network',
                defaultOpen: true,
                active: route.fullPath.includes('/impianti') && (routeSplits.length >= 3 ? routeSplits[3] !== 'impianti' : true),
                children: [
                    {
                        label: 'Lista impianti',
                        to: "/impianti",
                        description: 'Visualizza la lista degli impianti',
                        icon: 'lucide:list',
                        onSelect: handleSelect
                    },
                    {
                        label: 'Nuovo impianto',
                        to: "/impianti/nuovo",
                        description: 'Crea un nuovo impianto',
                        icon: 'lucide:plus',
                        onSelect: handleSelect
                    }
                ]
            },
            {
                label: "Utenti",
                icon: 'lucide:users',
                defaultOpen: true,
                active: route.fullPath.includes('/utenti') && (routeSplits.length >= 3 ? routeSplits[3] !== 'utenti' : true) && !route.fullPath.includes("/utenti/" + user.username),
                children: [
                    {
                        label: 'Lista utenti',
                        to: "/utenti",
                        description: 'Visualizza la lista degli utenti',
                        icon: 'lucide:list',
                        onSelect: handleSelect
                    },
                    {
                        label: 'Nuovo utente',
                        to: "/utenti/nuovo",
                        description: 'Crea un nuovo utente',
                        icon: 'lucide:plus',
                        onSelect: handleSelect
                    }
                ]
            },
            {
                label: 'mobileROUTER Manager',
                icon: 'ion:arrow-graph-up-right',
                defaultOpen: true,
                active: route.fullPath.includes('/mobilerouter'),
                children: [
                    {
                        label: 'Gestione mobileROUTER',
                        to: "/mobilerouter/dispositivi",
                        description: 'Visualizza la lista dei dispositivi',
                        icon: 'lucide:list',
                        onSelect: handleSelect
                    },
                    {
                        label: 'Log accessi',
                        to: "/mobilerouter/logsAccessi",
                        description: 'Log accessi ai siti',
                        icon: 'lucide:clipboard-list',
                        onSelect: handleSelect
                    },
                    {
                        label: 'Certificati',
                        icon: 'lucide:file-key-2',
                        defaultOpen: false,
                        active: route.fullPath.includes('/certificati') || route.fullPath.includes('/newCertificato'),
                        children: [
                            {
                                label: 'Certificati firmati',
                                to: "/mobilerouter/certificati",
                                description: 'Lista certificati firmati',
                                icon: 'lucide:signature',
                                onSelect: handleSelect
                            },
                            {
                                label: 'Nuovo Certificato',
                                to: "/mobilerouter/newCertificato",
                                description: 'Crea un nuovo certificato',
                                icon: 'lucide:plus',
                                onSelect: handleSelect
                            }]
                    }
                ]
            },
            { slot: 'separator' as const },
            {
                label: user.email,
                icon: 'lucide:user',
                class: 'font-bold',
                defaultOpen: true,
                active: route.fullPath.includes("/utenti/" + user.username) || route.fullPath.includes('/cambioPassword') || route.fullPath.includes('/cambioPassword'),
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog',
                        onSelect: handleSelect
                    },
                    {
                        label: "Cambio password",
                        to: "/cambioPassword",
                        icon: 'lucide:refresh-cw',
                        onSelect: handleSelect
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: '*:group-hover:text-error mt-5',
                        async onSelect() { handleSelect(true) }
                    }
                ]
            }
        ] satisfies NavigationMenuItem[]
    }
    else if (user.isAdmin) {
        return [
            {
                label: "Impianti",
                icon: 'lucide:network',
                defaultOpen: true,
                active: route.fullPath.includes('/impianti') && (routeSplits.length >= 3 ? routeSplits[3] !== 'impianti' : true),
                children: [
                    {
                        label: 'Lista impianti',
                        to: "/impianti",
                        description: 'Visualizza la lista degli impianti',
                        icon: 'lucide:list',
                        onSelect: handleSelect
                    }
                ]
            },
            {
                label: user.email,
                icon: 'lucide:user',
                class: 'font-bold',
                defaultOpen: true,
                active: route.fullPath.includes('/utenti') && (routeSplits.length >= 3 ? routeSplits[3] !== 'utenti' : true) && !route.fullPath.includes("/utenti/" + user.username),
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog',
                        onSelect: handleSelect
                    },
                    {
                        label: "Cambio password",
                        to: "/cambioPassword",
                        icon: 'lucide:refresh-cw',
                        onSelect: handleSelect
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: '*:group-hover:text-error mt-5',
                        async onSelect() { handleSelect(true) }
                    }
                ]
            },
        ] satisfies NavigationMenuItem[]
    } else {
        return [
            {
                label: "Impianti",
                icon: 'lucide:network',
                defaultOpen: true,
                active: route.fullPath.includes('/impianti'),
                children: [
                    {
                        label: 'Lista impianti',
                        to: "/impianti",
                        description: 'Visualizza la lista degli impianti',
                        icon: 'lucide:list',
                        onSelect: handleSelect
                    },
                ]
            },
            {
                label: user.email,
                icon: 'lucide:user',
                class: 'font-bold',
                defaultOpen: true,
                active: route.fullPath.includes("/utenti/" + user.username) || route.fullPath.includes('/cambioPassword') || route.fullPath.includes('/cambioPassword'),
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog',
                        onSelect: handleSelect
                    },
                    {
                        label: "Cambio password",
                        to: "/cambioPassword",
                        icon: 'lucide:refresh-cw',
                        onSelect: handleSelect
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: '*:group-hover:text-error mt-5',
                        async onSelect() { handleSelect(true) }
                    }
                ]
            },
        ] satisfies NavigationMenuItem[]
    }
}