'use client'

import { useState } from 'react'
import type { PublicMenu } from '../lib/cafe/validation'

export function MenuFilter({ categories, items: menu }: PublicMenu) {
  const [activeCategory, setActiveCategory] = useState('Hepsi')
  const visibleItems = activeCategory === 'Hepsi' ? menu : menu.filter((item) => item.category === activeCategory)

  return (
    <>
      <div className="category-bar" role="group" aria-label="Menü kategorileri">
        {categories.map((category) => (
          <button key={category} type="button" className={activeCategory === category ? 'category-chip active' : 'category-chip'} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category} aria-controls="menu-results">{category}</button>
        ))}
      </div>
      <div className="menu-list" id="menu-results" aria-live="polite">
        {visibleItems.map((item) => (
          <article className="menu-item" key={item.id}>
            <div className="item-top"><h3>{item.name}</h3><span className="leader" aria-hidden="true" /><span className="price">{item.price}</span></div>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </>
  )
}
