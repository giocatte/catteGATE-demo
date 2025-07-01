export default defineEventHandler((event) => {
    const host = getRequestHeader(event, 'host') || ''
    console.log('server middleware', host)

    if (host.startsWith('criomega.') || host.startsWith('criomega_new.')) {
        event.context.tenantTheme = 'criomega'
    } else if (host.startsWith('clivet.')) {
        event.context.tenantTheme = 'clivet'
    } else {
        event.context.tenantTheme = ''
    }
})
