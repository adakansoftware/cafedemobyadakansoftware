'use client'
export default function OperationError({ reset }: { reset: () => void }) {
  return <section className="ops-status ops-error"><h1>İşlem açılamadı.</h1><p>Geçici bir bağlantı sorunu oluştu.</p><button className="ops-button" onClick={reset}>Tekrar dene</button></section>
}
