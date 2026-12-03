'use client'

import Link from 'next/link'
import { useState } from 'react'
import { FooterDesignCredit } from '../components/footer-design-credit'
import { categories, site } from '../content/site'
import type { MenuCategory } from '../content/site'
import { dayFlow, menu } from '../data/menu'

const links = [
  { label: 'Menü', href: '/#menu' },
  { label: 'Hakkımızda', href: '/hakkimizda' },
  { label: 'Konum', href: '/konum' },
  { label: 'İletişim', href: '/iletisim' },
]

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('Hepsi')
  const visibleItems = activeCategory === 'Hepsi' ? menu : menu.filter((item) => item.category === activeCategory)

  return (
    <main>
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="Adakan Kafe ana sayfa">ADAKAN<span>®</span></Link>
        <nav className="desktop-nav" aria-label="Ana gezinme">
          {links.map((link) => <Link href={link.href} key={link.label}>{link.label}</Link>)}
        </nav>
        <span className="header-city">{site.city} · KAFE</span>
      </header>

      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-topline"><span>Adakan Kafe</span><span>{site.city}</span></div>
        <h1 id="hero-title">GÜZEL<br />BİR <span>ARA.</span></h1>
        <div className="hero-bottom">
          <p>{site.tagline}</p>
          <a className="open-menu" href="#menu">Menüyü aç <span aria-hidden="true">↘</span></a>
        </div>
        <div className="hero-stamp" aria-hidden="true">KAHVE<br />SOFRA<br />MUHABBET</div>
      </section>

      <section className="menu-section" id="menu" aria-labelledby="menu-title">
        <div className="section-heading">
          <div><p className="eyebrow">BUGÜN NE ALIRSIN?</p><h2 id="menu-title">Menü<span>.</span></h2></div>
          <p className="section-aside">Günün her saatine<br />eşlik edecek bir şeyler.</p>
        </div>
        <div className="category-bar" aria-label="Menü kategorileri">
          {categories.map((category) => (
            <button key={category} type="button" className={activeCategory === category ? 'category-chip active' : 'category-chip'} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>{category}</button>
          ))}
        </div>
        <div className="menu-list" aria-live="polite">
          {visibleItems.map((item) => (
            <article className="menu-item" key={item.name}>
              <div className="item-top"><h3>{item.name}</h3><span className="leader" aria-hidden="true" /><span className="price">{item.price}</span></div>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
        <p className="menu-note">Alerjen bilgisi ve günün seçenekleri için bize sorabilirsin.</p>
      </section>

      <section className="flow-section" aria-labelledby="flow-title">
        <div className="flow-intro"><p className="eyebrow">BİZDE GÜN BÖYLE AKAR</p><h2 id="flow-title">Günün<br />akışı<span>.</span></h2></div>
        <div className="flow-strips">
          {dayFlow.map((part) => (
            <article className={`flow-strip ${part.tone}`} key={part.time}>
              <div className="flow-label"><h3>{part.time}</h3><p>{part.note}</p></div>
              <ul>{part.items.map((item) => <li key={item}>{item}</li>)}</ul>
              <span className="flow-mark" aria-hidden="true">{part.time === 'Sabah' ? '☼' : part.time === 'Akşam' ? '◒' : '◌'}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="receipt-section" aria-labelledby="receipt-title">
        <div className="receipt-intro"><p className="eyebrow">KAPIMIZ AÇIK</p><h2 id="receipt-title">Bir kahve<br />daha?</h2><Link href="/konum" className="receipt-link">Yolunu bul <span aria-hidden="true">↗</span></Link></div>
        <div className="receipt">
          <div className="receipt-brand">ADAKAN KAFE</div><div className="receipt-sub">GÜNÜN GÜZEL BİR YERİ</div>
          <div className="receipt-rule">····························</div>
          <div className="receipt-row"><span>ADRES</span><span>{site.address}</span></div>
          <div className="receipt-row"><span>ŞEHİR</span><span>{site.city}</span></div>
          <div className="receipt-row"><span>AÇIK</span><span>{site.hours}</span></div>
          <div className="receipt-row"><span>TELEFON</span><span>{site.phoneDisplay}</span></div>
          <div className="receipt-rule">····························</div>
          <p className="receipt-goodbye">Görüşmek üzere.</p>
          <div className="receipt-barcode" aria-hidden="true">|||| || ||| || |||| | || |||</div>
        </div>
      </section>

      <footer className="site-footer"><Link className="footer-logo" href="/">Adakan Kafe</Link><span>{site.city} · Her gün güzel bir ara.</span><FooterDesignCredit /></footer>
      <nav className="mobile-nav" aria-label="Hızlı gezinme">
 <a href="#menu">Menü</a>
 <Link href="/hakkimizda">Hakkımızda</Link>
 <Link href="/konum">Konum</Link>
 <Link href="/iletisim">İletişim</Link>
 <a href={`tel:+${site.phoneDigits}`}>Ara</a>
      </nav>
    </main>
  )
}
