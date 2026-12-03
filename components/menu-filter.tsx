'use client'

import { useState } from 'react'
import { categories } from '../content/site'
import type { MenuCategory } from '../content/site'
import { menu } from '../data/menu'

export function MenuFilter() {
  const [activeCategory, setActiveCategory] = useState<MenuCategory>('Hepsi')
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
          <article className="menu-item" key={item.name}>
            <div className="item-top"><h3>{item.name}</h3><span className="leader" aria-hidden="true" /><span className="price">{item.price}</span></div>
            <p>{item.description}</p>
          </article>
        ))}
      </div>
    </>
  )
}
