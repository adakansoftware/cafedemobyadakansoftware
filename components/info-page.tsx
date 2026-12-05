import Link from 'next/link'
import { site } from '../content/site'
import { FooterDesignCredit } from './footer-design-credit'

const nav = [
  { label: 'Ana sayfa', href: '/' },
  { label: 'Menü', href: '/menu' },
  { label: 'Hakkımızda', href: '/hakkimizda' },
  { label: 'Konum', href: '/konum' },
  { label: 'İletişim', href: '/iletisim' },
]

export function InfoPage({ title, kicker, children, className = '' }: { title: string; kicker: string; children: React.ReactNode; className?: string }) {
  return <main className={`info-page ${className}`}>
    <header className="site-header">
      <Link className="wordmark" href="/">ADAKAN<span>®</span></Link>
      <nav className="desktop-nav" aria-label="Ana gezinme">{nav.map((item) => <Link key={item.label} href={item.href}>{item.label}</Link>)}</nav>
      <span className="header-city">{site.city} · KAFE</span>
    </header>
    <section className="info-hero"><p className="eyebrow">{kicker}</p><h1>{title}<span>.</span></h1><p className="info-lede">{site.tagline}</p></section>
    <div className="info-content">{children}</div>
    <footer className="site-footer"><Link className="footer-logo" href="/">Adakan Kafe</Link><span>{site.city} · Her gün güzel bir ara.</span><FooterDesignCredit /></footer>
    <nav className="mobile-nav" aria-label="Hızlı gezinme"><Link href="/">Ana sayfa</Link><Link href="/menu">Menü</Link><Link href="/hakkimizda">Hakkımızda</Link><Link href="/konum">Konum</Link><Link href="/iletisim">İletişim</Link><a href={`tel:+${site.phoneDigits}`}>Ara</a></nav>
  </main>
}
