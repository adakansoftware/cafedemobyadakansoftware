import { expect, test } from './fixtures'

for (const route of ['/hakkimizda', '/konum', '/iletisim']) {
  test(`${route} navigation remains readable on its paper background`, async ({ page }, testInfo) => {
    await page.goto(route)
    const selector = testInfo.project.use.isMobile ? '.mobile-nav' : '.site-header'
    const contrast = await page.locator(selector).evaluate((element) => {
      const style = getComputedStyle(element)
      const luminance = (color: string) => {
        const channels = color.match(/[\d.]+/g)!.slice(0, 3).map(Number).map((value) => {
          const channel = value / 255
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
        })
        return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722
      }
      const text = luminance(style.color)
      const background = luminance(style.backgroundColor)
      return (Math.max(text, background) + 0.05) / (Math.min(text, background) + 0.05)
    })
    expect(contrast, `${route} navigation contrast`).toBeGreaterThanOrEqual(4.5)
  })
}

for (const route of ['/', '/menu', '/hakkimizda', '/konum', '/iletisim']) {
  test(`${route} fits narrow phones and tablets without horizontal overflow`, async ({ page }) => {
    await page.goto(route)
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 390, 700, 701, 768]) {
      await page.setViewportSize({ width, height: 900 })
      const dimensions = await page.evaluate(() => ({ width: innerWidth, scroll: document.documentElement.scrollWidth }))
      expect(dimensions.scroll, `${route} at ${width}px`).toBeLessThanOrEqual(width)
    }
  })
}

test('mobile navigation exposes every information page', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 800 })
  await page.goto('/')
  for (const [name, path] of [['Hakkımızda', '/hakkimizda'], ['İletişim', '/iletisim'], ['Konum', '/konum']] as const) {
    const link = page.getByRole('navigation', { name: 'Hızlı gezinme' }).getByRole('link', { name, exact: true })
    await expect(link).toBeInViewport()
    await link.click()
    await expect(page).toHaveURL(new RegExp(`${path}$`))
  }
})
