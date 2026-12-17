import { randomUUID } from 'node:crypto'
import { HttpError, db, handle, json, readJson, requireAdmin } from '../_lib.js'

// Rasm yuklash: brauzer rasmni kichraytirib, base64 ko'rinishida yuboradi.
export const POST = handle(async (req) => {
  requireAdmin(req)
  const { data } = await readJson<{ data?: string }>(req)
  const m = /^data:image\/(jpeg|png|webp);base64,(.+)$/.exec(data ?? '')
  if (!m) throw new HttpError(400, 'invalid_image')
  const bytes = Buffer.from(m[2], 'base64')
  if (bytes.length > 3 * 1024 * 1024) throw new HttpError(413, 'too_large')
  const path = `${randomUUID()}.${m[1] === 'jpeg' ? 'jpg' : m[1]}`
  const { error } = await db.storage.from('shop_products').upload(path, bytes, { contentType: `image/${m[1]}` })
  if (error) throw new Error(error.message)
  return json({ url: db.storage.from('shop_products').getPublicUrl(path).data.publicUrl })
})
