// composables/getNavigationItems.client.ts
import type { NavigationMenuItem } from '@nuxt/ui'
import { useUserStore } from '~/stores/user'

export function getNavigationItems(emit: (event: "close", ...args: any[]) => void) {
    const user = useUserStore()
    user.loadFromStorage()

    const handleSelect = () => emit('close')

    if (user.isSuperAdmin) {
        return [
            {
                label: "Impianti",
                icon: 'lucide:network',
                defaultOpen: true,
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
                children: [
                    {
                        label: 'Lista utenti',
                        to: "/utenti",
                        description: 'Visualizza la lista degli utenti',
                        icon: 'lucide:list'
                    },
                    {
                        label: 'Nuovo utente',
                        to: "/utenti/nuovo",
                        description: 'Crea un nuovo utente',
                        icon: 'lucide:plus'
                    }
                ]
            },
            {
                label: user.username,
                icon: 'lucide:user',
                class: 'font-bold',
                defaultOpen: true,
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog'
                    },
                    {
                        label: "Cambio password",
                        to: "/cambioPassword",
                        icon: 'lucide:refresh-cw'
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: 'hover:text-error',
                        async onSelect() {
                            user.clearUser()
                        }
                    }
                ]
            },
            { slot: 'separator' as const },
            {
                label: 'Mobile Router Manager',
                icon: 'ion:arrow-graph-up-right',
                defaultOpen: true,
                children: [
                    {
                        label: 'Lista Dispositivi',
                        to: "/mobilerouter/dispositivi",
                        description: 'Visualizza la lista dei dispositivi',
                        icon: 'lucide:list'
                    },
                    {
                        label: 'Log accessi',
                        to: "/mobilerouter/logsAccessi",
                        description: 'Log accessi ai siti',
                        icon: 'lucide:clipboard-list',
                    },
                    {
                        label: 'Certificati',
                        to: "/mobilerouter/certificati",
                        description: 'Lista certificati firmati',
                        icon: 'lucide:signature',
                    },
                    // {
                    //     label: 'Utenti',
                    //     icon: 'lucide:users',
                    //     children: [
                    //         {
                    //             label: 'Lista Utenti',
                    //             to: "/mobilerouter/utenti",
                    //             description: 'Visualizza la lista dei dispositivi',
                    //             icon: 'lucide:list'
                    //         },
                    //         {
                    //             label: 'Nuovo',
                    //             to: "/mobilerouter/utenti/nuovo",
                    //             description: 'Crea un nuovo utente',
                    //             icon: 'lucide:plus'
                    //         }
                    //     ]
                    // }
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
                children: [
                    {
                        label: 'Lista impianti',
                        to: "/impianti",
                        description: 'Visualizza la lista degli impianti',
                        icon: 'lucide:list',
                    },
                    {
                        label: 'Nuovo impianto',
                        to: "/impianti/nuovo",
                        description: 'Crea un nuovo impianto',
                        icon: 'lucide:plus',
                    }
                ]
            },
            {
                label: user.username,
                icon: 'lucide:user',
                class: 'font-bold',
                defaultOpen: true,
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog'
                    },
                    {
                        label: "Cambio password",
                        to: "/cambioPassword",
                        icon: 'lucide:refresh-cw'
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: 'text-error',
                        async onSelect() {
                            user.clearUser()
                        }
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
                children: [
                    {
                        label: 'Lista impianti',
                        to: "/impianti",
                        description: 'Visualizza la lista degli impianti',
                        icon: 'lucide:list',
                    },
                ]
            },
            {
                label: "Account - " + user.username,
                icon: 'lucide:user',
                defaultOpen: true,
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog'
                    },
                    {
                        label: "Cambio password",
                        to: "/cambioPassword",
                        icon: 'lucide:refresh-cw'
                    },
                    {
                        label: "Logout",
                        to: "/login",
                        icon: 'lucide:log-out',
                        class: 'text-error',
                        async onSelect() {
                            user.clearUser()
                        }
                    }
                ]
            },
        ] satisfies NavigationMenuItem[]
    }
}