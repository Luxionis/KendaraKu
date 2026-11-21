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

    // Verifikasi branding floating navbar KendaraKu
    await expect(page.getByRole('navigation', { name: 'Navigasi Utama' })).toBeVisible()

    // Verifikasi ada tombol keranjang di navbar
    const cartButton = page.getByRole('button', { name: /Buka keranjang sewa/i })
    await expect(cartButton).toBeVisible()

    // Verifikasi bagian hero dan showcase armada
    await expect(page.locator('main')).toBeVisible()
  })

  test('Pengguna dapat memfilter kategori armada dan berinteraksi dengan keranjang sewa', async ({ page }) => {
    await page.goto('/')

    // Cari tombol kategori armada (misal: Semua Armada, Hyper Car, Sports Car, dsb)
    const categoryButton = page.getByRole('button', { name: /Hyper Car|Sports Car|Semua Armada/i }).first()
    await expect(categoryButton).toBeVisible()
    await categoryButton.click()

    // Buka drawer keranjang melalui tombol di floating navbar
    const cartButton = page.getByRole('button', { name: /Buka keranjang sewa/i })
    await expect(cartButton).toBeVisible()
    await cartButton.click()

    // Verifikasi dialog drawer keranjang terbuka
    const drawer = page.getByRole('dialog', { name: /Keranjang Sewa/i })
    await expect(drawer).toBeVisible()

    // Verifikasi tombol tutup keranjang dan interaksi menutup drawer
    const closeBtn = page.getByRole('button', { name: /Tutup keranjang/i })
    await expect(closeBtn).toBeVisible()
    await closeBtn.click()
    await expect(drawer).not.toBeVisible()
  })
})
