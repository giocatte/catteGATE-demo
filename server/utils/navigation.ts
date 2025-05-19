// utils/navigation.ts
import type { NavigationMenuItem } from '@nuxt/ui'
import { useUserStore } from '~/stores/user'

export function getNavigationItems_Manual() {
    const user = useUserStore()
    user.loadFromStorage()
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
                label: 'Mobile Router',
                icon: 'lucide:router',
                defaultOpen: false,
                to: '/mobilerouter/'
            },
            {
                label: user.username,
                icon: 'lucide:user',
                class: 'font-bold',
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog'
                    },
                    {
                        label: "Password Reset",
                        to: "/passwordReset",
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
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog'
                    },
                    {
                        label: "Password Reset",
                        to: "/passwordReset",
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
                children: [
                    {
                        label: "Profilo",
                        to: "/utenti/" + user.username,
                        icon: 'lucide:user-cog'
                    },
                    {
                        label: "Password Reset",
                        to: "/passwordReset",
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