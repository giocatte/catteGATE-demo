// server/api/mobilerouter/certificati/create-csr.post.ts
import { requireSuperAdmin } from '~/server/utils/auth'

export default defineEventHandler(async (event) => {
  await requireSuperAdmin(event)

  const body = await readBody(event)
  const cn = body.cn

  const formData = new FormData()
  formData.append('cn', cn)

  const res = await $fetch('http://172.21.1.7:8080/create-csr/', {
    method: 'POST',
    body: formData
  })

  return res
})
