import { handle, isAdmin, json, requireUser } from './_lib.js'

export const GET = handle(async (req) => {
  const user = requireUser(req)
  return json({ user, isAdmin: isAdmin(user) })
})
