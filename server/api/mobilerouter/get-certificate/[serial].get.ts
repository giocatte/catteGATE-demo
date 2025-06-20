export default defineEventHandler(async (event) => {
  const serial = getRouterParam(event, 'serial')
  const res = await fetch(`http://172.21.1.7:8080/get-certificate/${serial}`)
  const cert = await res.text()
  return cert
})