import { expect, test } from '@playwright/test'

test('menu categories filter products and restore the complete menu', async ({ page }) => {
  await page.goto('/')
  const items = page.locator('#menu article')
  await expect(items).toHaveCount(26)
  for (const [category, count, product] of [
    ['Sıcak kahveler', 8, 'Espresso'],
    ['Soğuk içecekler', 5, 'Cold brew'],
    ['Çaylar', 4, 'Demleme çay'],
    ['Tatlılar', 4, 'San Sebastian'],
    ['Kahvaltılık', 5, 'Menemen'],
  ] as const) {
    const button = page.getByRole('button', { name: category, exact: true })
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(items).toHaveCount(count)
    await expect(items.getByRole('heading', { name: product, exact: true })).toBeVisible()
  }
  await page.getByRole('button', { name: 'Hepsi', exact: true }).click()
  await expect(items).toHaveCount(26)
})

test('every menu item displays a positive lira price', async ({ page }) => {
  await page.goto('/')
  const prices = await page.locator('#menu .price').allTextContents()
  expect(prices).toHaveLength(26)
  for (const price of prices) expect(price).toMatch(/^[1-9]\d* ₺$/)
})

test('contact links reach the supplied business channels', async ({ page }) => {
  await page.goto('/iletisim')
  await expect(page.locator('.contact-lines a').nth(0)).toHaveAttribute('href', 'tel:+905399416521')
  const whatsapp = await page.locator('.contact-lines a').nth(1).getAttribute('href')
  const url = new URL(whatsapp!)
  expect(url.origin + url.pathname).toBe('https://wa.me/905399416521')
  expect(url.searchParams.get('text')).toContain('kafe web sitesi')
  await expect(page.locator('.contact-lines a').nth(2)).toHaveAttribute('href', 'https://instagram.com/adakansoftware')
  const credit = page.getByRole('link', { name: 'Adakan Software', exact: true })
  await expect(credit).toHaveAttribute('href', 'https://www.adakansoftware.com')
  await expect(credit).toHaveAttribute('target', '_blank')
  await expect(credit).toHaveAttribute('rel', 'noopener noreferrer')
  await page.evaluate(() => document.fonts.ready)
  await expect(credit).toHaveCSS('font-family', /SF Pro Display Credit/)
  expect(await page.evaluate(() => document.fonts.check('13px "SF Pro Display Credit"'))).toBe(true)
})

test('location opens the representative district without placeholder text', async ({ page }) => {
  await page.goto('/konum')
  const href = await page.getByRole('link', { name: 'Haritada aç' }).getAttribute('href')
  expect(new URL(href!).searchParams.get('q')).toBe('Kadıköy, İstanbul')
  await expect(page.locator('.address-large')).toContainText('Örnek konum')
  await expect(page.locator('.hours-line strong')).not.toHaveText('[saat]')
})

test('all routes load and the menu link returns to the menu', async ({ page }, testInfo) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  for (const route of ['/', '/hakkimizda', '/konum', '/iletisim']) {
    const response = await page.goto(route)
    expect(response?.status()).toBe(200)
    await expect(page.locator('h1')).toBeVisible()
  }
  const navigation = page.getByRole('navigation', {
    name: testInfo.project.name === 'mobile' ? 'Hızlı gezinme' : 'Ana gezinme',
  })
  await navigation.getByRole('link', { name: 'Menü', exact: true }).click()
  await expect(page).toHaveURL(/\/#menu$/)
  await expect(page.locator('#menu')).toBeInViewport()
  expect(errors).toEqual([])
})
