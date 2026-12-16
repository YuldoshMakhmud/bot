import { getUser, haptic, insideTelegram } from './telegram.ts'

export default function App() {
  const user = getUser()
  const name = user?.first_name ?? 'Mehmon'

  return (
    <main className="page">
      <header className="hero">
        <div className="avatar">{name.charAt(0)}</div>
        <h1>Assalomu alaykum, {name}!</h1>
        <p className="muted">
          {insideTelegram
            ? 'Mini app Telegram ichida ishlayapti.'
            : 'Hozir brauzerda ochilgan. To‘liq ishlashi uchun bot orqali oching.'}
        </p>
      </header>

      <section className="card">
        <h2>Tez orada</h2>
        <p className="muted">Bu yerda mini app’ning asosiy funksiyalari bo‘ladi.</p>
        <button className="btn" onClick={() => haptic('medium')}>
          Boshlash
        </button>
      </section>
    </main>
  )
}
