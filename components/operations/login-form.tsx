'use client'
import { useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth/client'
export function LoginForm() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const form = new FormData(event.currentTarget)
    setBusy(true); setError('')
    try {
      const result = await authClient.signIn.email({ email: String(form.get('email')), password: String(form.get('password')) })
      if (result.error) { setError('Giriş yapılamadı. Bilgilerini kontrol et.'); return }
      window.location.assign('/admin')
    } catch { setError('Giriş servisine ulaşılamadı. Tekrar dene.') }
    finally { setBusy(false) }
  }
  return <form className="ops-card ops-form" style={{ maxWidth: 480 }} onSubmit={submit}><label>E-posta<input name="email" type="email" autoComplete="username" required /></label><label>Şifre<input name="password" type="password" autoComplete="current-password" required minLength={8} /></label>{error && <p role="alert" className="ops-status ops-error">{error}</p>}<button className="ops-button" disabled={busy}>{busy ? 'Giriş yapılıyor…' : 'Giriş yap'}</button></form>
}
