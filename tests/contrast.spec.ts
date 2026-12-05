import type { Locator } from '@playwright/test'
import { expect, test } from './fixtures'

async function contrastAgainstBackground(locator: Locator, outline = false) {
  return locator.evaluate((element, useOutline) => {
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = 1
    const context = canvas.getContext('2d')!
    const rgba = (color: string) => {
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = color
      context.fillRect(0, 0, 1, 1)
      return Array.from(context.getImageData(0, 0, 1, 1).data)
    }
    const luminance = (channels: number[]) => channels.slice(0, 3).map((value) => {
      const channel = value / 255
      return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
    }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0)
    let ancestor: Element | null = useOutline ? element.parentElement : element
    while (ancestor) {
      const background = rgba(getComputedStyle(ancestor).backgroundColor)
      if (background[3] === 255) {
        const style = getComputedStyle(element)
        const foreground = luminance(rgba(useOutline ? style.outlineColor : style.color))
        const behind = luminance(background)
        return (Math.max(foreground, behind) + 0.05) / (Math.min(foreground, behind) + 0.05)
      }
      if (background[3] !== 0) throw new Error('Translucent backgrounds require compositing')
      ancestor = ancestor.parentElement
    }
    throw new Error('No opaque background found')
  }, outline)
}

for (const [route, selectors] of [['/menu', ['.menu-item > p', '.menu-note']], ['/', ['.receipt-row span:first-child']]] as const) {
test(`${route} small muted text meets minimum contrast`, async ({ page }) => {
  await page.goto(route)
  for (const selector of selectors) {
    const elements = page.locator(selector)
    expect(await elements.count(), selector).toBeGreaterThan(0)
    for (const element of await elements.all()) {
      expect.soft(await contrastAgainstBackground(element), selector).toBeGreaterThanOrEqual(4.5)
    }
  }
})
}

test('hero menu link has visible keyboard focus', async ({ page, browserName }) => {
  await page.goto('/')
  const link = page.locator('.hero .open-menu')
  for (let step = 0; step < 12; step++) {
    await page.keyboard.press('Tab')
    if (await link.evaluate((element) => element === document.activeElement)) break
  }
  // Windows WebKit excludes links from its default Tab cycle. Keep keyboard
  // modality, then focus the link explicitly to verify its focus appearance.
  if (browserName === 'webkit') await link.focus()
  await expect(link).toBeFocused()
  expect(await link.evaluate((element) => element.matches(':focus-visible'))).toBe(true)
  await expect(link).toHaveCSS('outline-style', 'solid')
  await expect(link).toHaveCSS('outline-width', '3px')
  expect(await contrastAgainstBackground(link, true)).toBeGreaterThanOrEqual(3)
})
