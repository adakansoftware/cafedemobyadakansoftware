'use client'
import { useEffect, useState, type FormEvent } from 'react'
import { authClient } from '@/lib/auth/client'
import { canTransitionOrder, canTransitionReservation, formatPrice, orderStatuses, reservationStatuses } from '@/lib/cafe/validation'

type Tab = 'products' | 'categories' | 'orders' | 'reservations' | 'audit'
type Category = { id: string; name: string; position: number; active: boolean; version: number }
type Product = Category & { description: string; priceKurus: number; categoryId: string }
type RequestRow = { id: string; name: string; phone: string; note: string; version: number; status: string; createdAt: string; startsAt?: string; guests?: number; totalKurus?: number; paymentStatus?: string; items?: { productName: string; quantity: number; unitPriceKurus: number }[] }
const labels: Record<string, string> = { products: 'Ürünler', categories: 'Kategoriler', orders: 'Siparişler', reservations: 'Rezervasyonlar', audit: 'İşlem geçmişi', pending: 'Bekliyor', accepted: 'Kabul edildi', preparing: 'Hazırlanıyor', ready: 'Hazır', completed: 'Teslim edildi', cancelled: 'İptal', confirmed: 'Onaylandı', declined: 'Reddedildi' }
async function api(path: string, method = 'GET', body?: unknown, signal?: AbortSignal) {
  const response = await fetch(path, { method, signal, headers: body ? { 'Content-Type': 'application/json' } : undefined, body: body ? JSON.stringify(body) : undefined, cache: 'no-store' })
  const data = await response.json()
  if (!response.ok) {
    if (response.status === 401) window.location.assign('/admin/giris')
    throw new Error(data.error ?? 'İşlem tamamlanamadı.')
  }
  return data
}
export function AdminPanel() {
  const [tab, setTab] = useState<Tab>('orders')
  const [page, setPage] = useState(0)
  const [revision, setRevision] = useState(0)
  const [rows, setRows] = useState<unknown[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [editing, setEditing] = useState<Partial<Product> | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  useEffect(() => {
    const controller = new AbortController()
    setBusy(true); setError('')
    Promise.all([
      api(`/api/admin/${tab}?page=${page}`, 'GET', undefined, controller.signal),
      (async () => {
        const all: Category[] = []
        for (let index = 0; index <= 200; index++) {
          const entries: Category[] = await api(`/api/admin/categories?page=${index}`, 'GET', undefined, controller.signal)
          all.push(...entries)
          if (entries.length < 50) break
        }
        return all
      })(),
    ]).then(([records, options]) => { setRows(records); setCategories(options) })
      .catch((cause) => { if (!controller.signal.aborted) setError(cause.message) })
      .finally(() => { if (!controller.signal.aborted) setBusy(false) })
    return () => controller.abort()
  }, [tab, page, revision])
  async function mutate(body: unknown, method: string) {
    setBusy(true); setError(''); setMessage('')
    try {
      await api(`/api/admin/${tab}`, method, body)
      setEditing(null); setMessage('Kaydedildi.'); setRevision((value) => value + 1)
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'İşlem tamamlanamadı.') }
    finally { setBusy(false) }
  }
  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (busy || !editing) return
    const form = new FormData(event.currentTarget)
    const common = { name: String(form.get('name')), position: Number(form.get('position')), active: form.get('active') === 'on' }
    const data = tab === 'products' ? { ...common, description: String(form.get('description')), priceKurus: Math.round(Number(form.get('price')) * 100), categoryId: String(form.get('categoryId')) } : common
    void mutate(editing.id ? { id: editing.id, version: editing.version, data } : data, editing.id ? 'PATCH' : 'POST')
  }
  const isCatalog = tab === 'products' || tab === 'categories'
  const date = (value: string) => new Intl.DateTimeFormat('tr-TR', { timeZone: 'Europe/Istanbul', dateStyle: 'short', timeStyle: 'short' }).format(new Date(value))
  return <>
    <div className="ops-actions"><button className="ops-button secondary" disabled={busy} onClick={() => setRevision((value) => value + 1)}>Yenile</button><button className="ops-button secondary" disabled={busy} onClick={async () => { try { const result = await authClient.signOut(); if (result.error) throw new Error(); window.location.assign('/admin/giris') } catch { setError('Çıkış yapılamadı. Tekrar deneyin.') } }}>Çıkış yap</button></div>
    <div className="ops-tabs" role="group" aria-label="Yönetim bölümleri">{(['orders', 'reservations', 'products', 'categories', 'audit'] as Tab[]).map((value) => <button disabled={busy} key={value} aria-pressed={tab === value} onClick={() => { setTab(value); setPage(0); setRows([]); setEditing(null); setMessage('') }}>{labels[value]}</button>)}</div>
    {error && <p className="ops-status ops-error" role="alert">{error}</p>}{message && <p className="ops-status" role="status">{message}</p>}
    {busy && <p role="status">İşleniyor…</p>}
    {isCatalog && <button disabled={busy} className="ops-button" onClick={() => setEditing({ name: '', description: '', priceKurus: 10000, position: 0, active: true, categoryId: categories[0]?.id })}>Yeni {tab === 'products' ? 'ürün' : 'kategori'}</button>}
    {editing && <form className="ops-card ops-form" onSubmit={save} key={editing.id ? editing.id + ':' + editing.version : 'new'} style={{ marginTop: 20 }}><h2>{editing.id ? 'Düzenle' : 'Yeni kayıt'}</h2><label>Ad<input name="name" defaultValue={editing.name} required minLength={2} maxLength={tab === 'products' ? 100 : 80} /></label>{tab === 'products' && <><label>Açıklama<textarea name="description" defaultValue={editing.description} maxLength={300} /></label><label>Fiyat (TL)<input name="price" type="number" min={1} max={100000} step="0.01" required defaultValue={(editing.priceKurus ?? 0) / 100} /></label><label>Kategori<select name="categoryId" required defaultValue={editing.categoryId}>{categories.map((item) => <option key={item.id} value={item.id}>{item.name}{item.active ? '' : ' (gizli)'}</option>)}</select></label></>}<label>Sıra<input name="position" type="number" min={0} max={10000} step={1} defaultValue={editing.position} required /></label><label>Menüde göster<input name="active" type="checkbox" defaultChecked={editing.active} /></label><div className="ops-actions"><button className="ops-button" disabled={busy}>Kaydet</button><button type="button" className="ops-button secondary" onClick={() => setEditing(null)} disabled={busy}>Vazgeç</button></div></form>}
    <section aria-label={labels[tab]} aria-busy={busy} className="ops-card" style={{ marginTop: 20 }}>
      {!rows.length && !busy && <p>Kayıt bulunamadı.</p>}
      {isCatalog && <div className="ops-table-wrap"><table className="ops-table"><thead><tr><th>Ad</th>{tab === 'products' && <th>Fiyat</th>}<th>Durum</th><th>İşlem</th></tr></thead><tbody>{(rows as Product[]).map((row) => <tr key={row.id}><td>{row.name}</td>{tab === 'products' && <td>{formatPrice(row.priceKurus)}</td>}<td>{row.active ? 'Görünür' : 'Gizli'}</td><td><button disabled={busy} className="ops-button secondary" onClick={() => setEditing(row)} aria-label={`${row.name} düzenle`}>Düzenle</button></td></tr>)}</tbody></table></div>}
      {(tab === 'orders' || tab === 'reservations') && (rows as RequestRow[]).map((row) => <article key={row.id} className="ops-record"><h2>{row.name}</h2><p className="ops-code">{row.id}</p><p>{row.phone} · {date(row.createdAt)}</p><p><strong>{labels[row.status]}</strong></p>{row.note && <p>{row.note}</p>}{tab === 'orders' ? <><ul>{row.items?.map((item, i) => <li key={i}>{item.quantity} × {item.productName} — {formatPrice(item.unitPriceKurus * item.quantity)}</li>)}</ul><p><strong>{formatPrice(row.totalKurus!)}</strong> · {row.paymentStatus === 'paid' ? 'Tahsil edildi' : row.paymentStatus === 'refunded' ? 'İade edildi' : 'İşletmede ödeme bekleniyor'}</p></> : <p>{row.guests} kişi · {date(row.startsAt!)}</p>}<div className="ops-actions">{(tab === 'orders' ? orderStatuses : reservationStatuses).filter((status) => tab === 'orders' ? canTransitionOrder(row.status, status) : canTransitionReservation(row.status, status)).map((status) => <button key={status} disabled={busy} className="ops-button secondary" onClick={() => void mutate({ id: row.id, version: row.version, data: { status } }, 'PATCH')}>{labels[status]}</button>)}{tab === 'orders' && row.paymentStatus === 'unpaid' && !['pending', 'cancelled'].includes(row.status) && <button disabled={busy} className="ops-button secondary" onClick={() => { if (window.confirm('İşletmede ödeme alındığını onaylıyor musunuz?')) void mutate({ id: row.id, version: row.version, data: { paymentStatus: 'paid' } }, 'PATCH') }}>Ödeme alındı</button>}{tab === 'orders' && row.paymentStatus === 'paid' && <button disabled={busy} className="ops-button secondary" onClick={() => { if (window.confirm('İşletmede tutarın tamamı müşteriye iade edildi mi? Bu işlem yalnız kayıt tutar; para transferi yapmaz.')) void mutate({ id: row.id, version: row.version, data: { paymentStatus: 'refunded' } }, 'PATCH') }}>İade yapıldı</button>}</div></article>)}
      {tab === 'audit' && (rows as { id: string; action: string; entityId: string; actorId: string; createdAt: string }[]).map((row) => <article key={row.id} className="ops-record"><strong>{row.action}</strong><p>{date(row.createdAt)}</p><p className="ops-code">Kayıt: {row.entityId}<br />Yetkili: {row.actorId}</p></article>)}
    </section><div className="ops-actions"><button className="ops-button secondary" disabled={busy || page === 0} onClick={() => setPage((value) => value - 1)}>Önceki</button><span>Sayfa {page + 1}</span><button className="ops-button secondary" disabled={busy || rows.length < 50 || page >= 200} onClick={() => setPage((value) => value + 1)}>Sonraki</button></div>
  </>
}
