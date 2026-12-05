import { expect, test } from './fixtures'

test('category controls expose their group and associated results', async ({ page }) => {
  await page.goto('/menu')
  const group = page.getByRole('group', { name: 'Menü kategorileri' })
  await expect(group).toBeVisible()
  const buttons = group.getByRole('button')
  await expect(buttons).toHaveCount(6)
  for (const button of await buttons.all()) {
    const id = await button.getAttribute('aria-controls')
    expect(id).toBeTruthy()
    await expect(page.locator(`[id="${id}"]`)).toHaveAttribute('aria-live', 'polite')
  }
})

test('keyboard filtering preserves focus and a single active category', async ({ page }) => {
  await page.goto('/menu')
  const all = page.getByRole('button', { name: 'Hepsi', exact: true })
  const coffee = page.getByRole('button', { name: 'Sıcak kahveler', exact: true })
  await all.focus()
  await page.keyboard.press('Tab')
  await expect(coffee).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#menu article')).toHaveCount(8)
  await expect(coffee).toBeFocused()
  await expect(page.locator('.category-bar [aria-pressed="true"]')).toHaveCount(1)
  await expect(all).toHaveAttribute('aria-pressed', 'false')
  await page.keyboard.press('Shift+Tab')
  await page.keyboard.press('Space')
  await expect(page.locator('#menu article')).toHaveCount(26)
  await expect(all).toBeFocused()
  await expect(all).toHaveAttribute('aria-pressed', 'true')
})

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false })

  test('menu and contact information remain available', async ({ page }, testInfo) => {
    await page.goto('/menu')
    await expect(page.locator('#menu article')).toHaveCount(26)
    await expect(page.locator('#menu article').first()).toContainText('Espresso')
    const navigation = page.getByRole('navigation', {
      name: testInfo.project.use.isMobile ? 'Hızlı gezinme' : 'Ana gezinme',
    })
    await navigation.getByRole('link', { name: 'İletişim', exact: true }).click()
    await expect(page).toHaveURL(/\/iletisim$/)
    await expect(page.locator('.contact-lines a').first()).toHaveAttribute('href', 'tel:+905399416521')
    await expect(page.locator('h1')).toBeVisible()
  })
})
