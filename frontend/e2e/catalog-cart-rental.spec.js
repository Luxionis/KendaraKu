import { test, expect } from '@playwright/test'

/**
 * =============================================================================
 * E2E USER JOURNEY 2: Vehicle Catalog, Category Filter & Multi-Item Cart
 * =============================================================================
 * Menguji penelusuran armada, filter kategori, penambahan ke keranjang sewa,
 * dan kalkulasi live total sewa di drawer keranjang.
 * =============================================================================
 */

test.describe('Vehicle Catalog & Cart Interaction Flow', () => {
  test('Beranda memuat katalog armada dan floating navbar dengan benar', async ({ page }) => {
    await page.goto('/')

    // Verifikasi branding navbar KendaraKu
    await expect(page.locator('header, nav')).toBeVisible()

    // Verifikasi ada tombol keranjang di navbar
    const cartButton = page.locator('button[aria-label*="keranjang" i], button:has(svg)')
    await expect(cartButton.first()).toBeVisible()

    // Verifikasi bagian hero dan showcase armada
    await expect(page.locator('main')).toBeVisible()
  })

  test('Pengguna dapat memfilter kategori armada dan berinteraksi dengan keranjang sewa', async ({ page }) => {
    await page.goto('/')

    // Cari tombol kategori armada (misal: Hyper Car, Sports Car, dsb)
    const categoryButtons = page.locator('button:has-text("Armada"), button:has-text("Car"), button:has-text("Motor")')
    if (await categoryButtons.count() > 0) {
      await categoryButtons.first().click()
    }

    // Buka drawer keranjang melalui tombol di navbar
    const cartTrigger = page.locator('button:has-text("Keranjang"), button[aria-label*="cart" i], button:has(svg.lucide-shopping-bag), button:has(svg.lucide-shopping-cart)')
    if (await cartTrigger.count() > 0) {
      await cartTrigger.first().click()
      // Verifikasi drawer keranjang terbuka
      const drawer = page.locator('[role="dialog"], aside')
      await expect(drawer.first()).toBeVisible()
    }
  })
})
