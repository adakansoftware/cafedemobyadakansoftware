import { expect, test } from './fixtures'

for (const route of ['/siparis', '/rezervasyon', '/admin/giris']) {
  test(`${route} provides accessible forms without horizontal overflow`, async ({ page }) => {
    await page.goto(route)
    await expect(page.getByRole('main')).toBeVisible()
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(page.getByRole('button').last()).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
    expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('noindex')
  })
}
