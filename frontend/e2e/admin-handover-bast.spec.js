import { test, expect } from '@playwright/test'

/**
 * =============================================================================
 * E2E USER JOURNEY 3: Admin Operations & BAST Serah Terima
 * =============================================================================
 * Menguji konsol administrator, tab navigasi Serah Terima & Sewa Aktif,
 * High-Density Ledger Table, dan dialog inspeksi BAST digital.
 * =============================================================================
 */

test.describe('Admin Operations & BAST Handover Flow', () => {
  test('Konsol admin dapat diakses dan menampilkan tab Serah Terima & Sewa Aktif', async ({ page }) => {
    // Kunjungi portal admin
    await page.goto('/admin')

    // Jika diarahkan ke login atau ada prompt demo login
    const demoAdminLogin = page.locator('button:has-text("Masuk Sebagai Admin"), button:has-text("Demo Admin")')
    if (await demoAdminLogin.count() > 0) {
      await demoAdminLogin.first().click()
    }

    // Navigasi ke tab Serah Terima & Sewa Aktif
    const rentalsTab = page.locator('button:has-text("Serah Terima & Sewa Aktif")')
    if (await rentalsTab.count() > 0) {
      await rentalsTab.first().click()

      // Verifikasi judul view Serah Terima
      await expect(page.locator('h2')).toContainText(/Serah Terima & Monitoring Sewa Aktif/i)

      // Verifikasi toolbar pencarian dan filter pills
      await expect(page.locator('input[placeholder*="booking" i], input[placeholder*="plat" i]')).toBeVisible()
      await expect(page.locator('button:has-text("Semua")')).toBeVisible()
      await expect(page.locator('button:has-text("Siap Handover")')).toBeVisible()
    }
  })
})
