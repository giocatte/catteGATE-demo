// utils/navigation.ts
import { isLabeledStatement } from 'typescript'
import { useRouter } from 'vue-router'


export function getNavigationItems() {
    const router = useRouter()
    console.log('router.getRoutes()', router.getRoutes().map(route => ({
        label: route.meta?.title || route.name,
        to: route.path
    })))
    return router
        .getRoutes()
        .filter(route => !route.path?.toString().includes('()'))
        .map(route => ({
            label: (route.name?.toString().replace('-', '/') || '')
                .replace(/^\w/, c => c.toUpperCase())
                .replace('Index', 'Home'),
            to: route.path
        }))
}
// .filter(route => route.meta?.showInMenu) // puoi usare meta per filtrare

export function getNavigationItems_Manual(username : string) {
    return [
        {
            label: "Home",
            to: "/",
            icon: 'lucide:house'
        },
        {
            label: "Impianti",
            icon: 'lucide:network',
            children: [
                {
                    label: 'Lista impianti',
                    to: "/impianti",
                    description: 'Visualizza la lista degli impianti',
                    icon: 'lucide:list'
                },
                {
                    label: 'Nuovo impianto',
                    to: "/impianti/nuovo",
                    description: 'Crea un nuovo impianto',
                    icon: 'lucide:plus'
                }
            ]
        },
        {
            label: "Utenti",
            icon: 'lucide:users',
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
            label: "Account",
            icon: 'lucide:user',
            children: [
                {
                    label: "Profilo",
                    to: "/utenti/" + username,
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
                    icon: 'lucide:log-out'
                }
            ]
        },
    ]
}