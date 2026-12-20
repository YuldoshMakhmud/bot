import { randomUUID } from 'node:crypto'
import { db, decodeImage, handle, json, readJson, requireAdmin } from '../_lib.js'

// Mahsulot rasmini yuklash: brauzer rasmni kichraytirib, base64 ko'rinishida yuboradi.
export const POST = handle(async (req) => {
  requireAdmin(req)
  const { data } = await readJson<{ data?: string }>(req)
  const img = decodeImage(data)
  const path = `${randomUUID()}.${img.ext}`
  const { error } = await db.storage.from('shop-products').upload(path, img.bytes, { contentType: img.type })
  if (error) throw new Error(error.message)
  return json({ url: db.storage.from('shop-products').getPublicUrl(path).data.publicUrl })
})
