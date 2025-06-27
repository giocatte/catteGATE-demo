export default defineEventHandler((event) => {
    const host = getRequestHeader(event, 'host') || ''

    if (host.startsWith('criomega.')) {
        event.context.tenantTheme = 'criomega'
    } else if (host.startsWith('clivet.')) {
        event.context.tenantTheme = 'clivet'
    } else {
        event.context.tenantTheme = ''
    }
})
