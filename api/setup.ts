import { adminIds, handle, json } from './_lib.js'
import { appUrl, tgApi, webhookSecret } from './bot.js'

export const BOT_DESCRIPTION =
  "Assalomu alaykum, xush kelibsiz! 🛍\n\nBu sotuv boti. Ishga tushirish uchun «Start» tugmasini bosing."

// Botni bir marta sozlash: brauzerda https://<sayt>/api/setup ni oching.
// Webhook'ni faqat shu saytning o'ziga ulaydi, shuning uchun qayta ochish xavfsiz.
export const GET = handle(async (req) => {
  if (!process.env.TELEGRAM_BOT_TOKEN) return json({ ok: false, error: 'TELEGRAM_BOT_TOKEN topilmadi' }, 500)
  const url = appUrl(req)
  const results = {
    webhook: await tgApi('setWebhook', {
      url: `${url}/api/bot`,
      secret_token: webhookSecret(),
      allowed_updates: ['message'],
    }),
    menuButton: await tgApi('setChatMenuButton', {
      menu_button: { type: 'web_app', text: "Do'kon", web_app: { url: `${url}/uz` } },
    }),
    // Hamma uchun faqat /start, /admin esa faqat adminlarning menyusida ko'rinadi
    commands: await tgApi('setMyCommands', { commands: [{ command: 'start', description: "Do'konni ochish" }] }),
    // Botga birinchi kirganda, Start bosishdan oldin bo'sh chatda ko'rinadigan matn
    description: await tgApi('setMyDescription', { description: BOT_DESCRIPTION }),
  }
  const adminCommands = await Promise.all(
    adminIds().map((id) =>
      tgApi('setMyCommands', {
        scope: { type: 'chat', chat_id: id },
        commands: [
          { command: 'start', description: "Do'konni ochish" },
          { command: 'admin', description: 'Admin panel' },
        ],
      }),
    ),
  )
  // Admin hali botga /start bosmagan bo'lsa, uning menyusini sozlab bo'lmaydi: bu xato emas
  const ok = Object.values(results).every((r) => r.ok)
  return json({ ok, message: ok ? 'Bot sozlandi ✅' : 'Xatolik bor, pastdagi tafsilotlarga qarang', site: url, results, adminCommands })
})
