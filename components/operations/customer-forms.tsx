'use client'
import { useRef, useState, type FormEvent } from 'react'
import { createSubmission } from '@/lib/cafe/submission'
import { formatPrice, type PublicMenu } from '@/lib/cafe/validation'

function ContactFields({ disabled = false }: { disabled?: boolean }) {
  return <><label>Ad soyad<input disabled={disabled} name="name" autoComplete="name" required minLength={2} maxLength={80} /></label><label>Telefon<input disabled={disabled} name="phone" type="tel" autoComplete="tel" required minLength={10} maxLength={20} placeholder="+90 5xx xxx xx xx" /></label><label>Not<textarea disabled={disabled} name="note" maxLength={500} /></label></>
}
export function OrderForm({ menu }: { menu: PublicMenu }) {
  const [quantities, setQuantities] = useState<Record<string, number>>({})
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState<{ id: string; totalKurus?: number }>()
  const submission = useRef(createSubmission())
  const total = menu.items.reduce((sum, item) => sum + item.priceKurus * (quantities[item.id] || 0), 0)
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    setError('')
    const values = new FormData(event.currentTarget)
    const items = Object.entries(quantities).filter(([, quantity]) => quantity > 0).map(([productId, quantity]) => ({ productId, quantity }))
    if (!items.length) { setError('En az bir ürün seçin.'); return }
    setBusy(true)
    try { setResult(await submission.current.send('/api/orders', { name: values.get('name'), phone: values.get('phone'), note: values.get('note'), items, expectedTotalKurus: total })) }
    catch (cause) { setError(cause instanceof Error ? cause.message : 'Bağlantı hatası. Aynı talebi tekrar deneyebilirsiniz.') }
    finally { setBusy(false) }
  }
  if (result) return <div className="ops-status" role="status"><h2>Sipariş talebin alındı.</h2><p>İşletme onayından sonra hazırlanacak. Teslim alma ve ödeme kafede yapılır.</p><p>Tutar: {formatPrice(result.totalKurus!)}</p><p className="ops-code">Referans: {result.id}</p></div>
  return <form onSubmit={send}><div className="ops-grid"><div className="ops-card"><h2>Ne alırsın?</h2>{menu.items.map((item) => <div className="ops-item" key={item.id}><div><strong>{item.name}</strong><p className="ops-muted">{item.description}</p><span>{item.price}</span></div><label>Adet<input aria-label={`${item.name} adet`} type="number" min={0} max={20} step={1} value={quantities[item.id] ?? 0} disabled={busy || submission.current.pending} onChange={(event) => setQuantities({ ...quantities, [item.id]: Math.min(20, Math.max(0, Math.trunc(Number(event.target.value)))) })} /></label></div>)}</div><div className="ops-card ops-form"><h2>Teslim bilgileri</h2><ContactFields disabled={busy || submission.current.pending} /><div className="ops-total"><span>Toplam</span><span>{formatPrice(total)}</span></div><p className="ops-muted">Fiyatlar gönderim sırasında yeniden doğrulanır. Online ödeme kapalı; ödeme işletmede alınır.</p>{error && <p className="ops-status ops-error" role="alert">{error}</p>}<button className="ops-button" disabled={busy || total === 0}>{busy ? 'Gönderiliyor…' : 'Sipariş talebi gönder'}</button></div></div></form>
}
export function ReservationForm() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [reference, setReference] = useState('')
  const submission = useRef(createSubmission())
  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy) return
    const values = new FormData(event.currentTarget)
    setBusy(true); setError('')
    try {
      const data = await submission.current.send('/api/reservations', { name: values.get('name'), phone: values.get('phone'), note: values.get('note'), guests: Number(values.get('guests')), startsAt: `${values.get('date')}T${values.get('time')}:00+03:00` })
      setReference(data.id)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Bağlantı hatası. Tekrar deneyin.') }
    finally { setBusy(false) }
  }
  if (reference) return <div className="ops-status" role="status"><h2>Rezervasyon talebin alındı.</h2><p>Bu talep henüz masa garantisi değildir. İşletmenin onayı gerekir; onay için iletişime geçebilirsiniz.</p><p className="ops-code">Referans: {reference}</p></div>
  return <form className="ops-card ops-form" style={{ maxWidth: 640 }} onSubmit={send}><ContactFields disabled={busy || submission.current.pending} /><label>Kişi sayısı<input disabled={busy || submission.current.pending} type="number" name="guests" min={1} max={12} defaultValue={2} required /></label><label>Tarih<input disabled={busy || submission.current.pending} type="date" name="date" required /></label><label>Saat (İstanbul)<select disabled={busy || submission.current.pending} name="time" required>{Array.from({ length: 28 }, (_, i) => { const value = `${String(8 + Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`; return <option key={value}>{value}</option> })}</select></label><p className="ops-muted">En az 1 saat önceden, en fazla 90 gün sonrası için talep oluşturabilirsin. Oturum süresi 90 dakika.</p>{error && <p className="ops-status ops-error" role="alert">{error}</p>}<button className="ops-button" disabled={busy}>{busy ? 'Gönderiliyor…' : 'Rezervasyon talebi gönder'}</button></form>
}
