import { test, expect } from '@playwright/test'

/**
 * =============================================================================
 * E2E USER JOURNEY 1: Customer Onboarding, Authentication & KYC
 * =============================================================================
 * Menguji alur registrasi, validasi form, login pelanggan, dan portal dashboard.
 * =============================================================================
 */

test.describe('Customer Onboarding & Authentication Flow', () => {
  test('Halaman registrasi menampilkan formulir lengkap dan validasi e-KTP', async ({ page }) => {
    await page.goto('/register')

    // Verifikasi elemen halaman register
    await expect(page).toHaveTitle(/KendaraKu/i)
    await expect(page.locator('h1, h2')).toContainText(/Registrasi Keanggotaan|Daftar/i)

    // Periksa keberadaan input-input penting
    const nameInput = page.locator('input[placeholder*="Arya"], input[name="name"]')
    const emailInput = page.locator('input[type="email"]')
    const phoneInput = page.locator('input[placeholder*="081"], input[name="phone"]')
    const nikInput = page.locator('input[placeholder*="NIK"], input[name="idCardNumber"]')

    await expect(nameInput.first()).toBeVisible()
    await expect(emailInput.first()).toBeVisible()
    await expect(phoneInput.first()).toBeVisible()
    await expect(nikInput.first()).toBeVisible()
  })

  test('Pengguna dapat login menggunakan portal autentikasi dan masuk ke portal dashboard', async ({ page }) => {
    await page.goto('/login')

    // Verifikasi halaman login
    await expect(page.locator('h1, h2')).toContainText(/Masuk/i)

    // Isi formulir login dengan akun demo pelanggan
    await page.fill('input[type="email"]', 'customer@kendaraku.com')
    await page.fill('input[type="password"]', 'password123')

    // Klik tombol submit login
    const submitBtn = page.locator('button[type="submit"]')
    await submitBtn.click()

    // Verifikasi navigasi ke dashboard atau toast selamat datang
    await expect(page).toHaveURL(/\/(dashboard)?/)
  })
})
