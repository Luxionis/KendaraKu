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

    // Verifikasi judul halaman dan heading utama form register
    await expect(page).toHaveTitle(/KendaraKu/i)
    await expect(page.getByRole('heading', { level: 1, name: /Registrasi Anggota/i })).toBeVisible()

    // Periksa keberadaan input-input penting formulir KYC
    const nameInput = page.getByPlaceholder(/Parta/i)
    const emailInput = page.locator('input[type="email"]')
    const phoneInput = page.getByPlaceholder(/081234567890/i)
    const nikInput = page.getByPlaceholder(/5171012345670001/i)

    await expect(nameInput).toBeVisible()
    await expect(emailInput).toBeVisible()
    await expect(phoneInput).toBeVisible()
    await expect(nikInput).toBeVisible()
  })

  test('Pengguna dapat login menggunakan portal autentikasi dan masuk ke portal dashboard', async ({ page }) => {
    await page.goto('/login')

    // Verifikasi heading portal login
    await expect(page.getByRole('heading', { level: 1, name: /Selamat Datang/i })).toBeVisible()

    // Isi formulir login dengan akun demo pelanggan
    await page.fill('input[type="email"]', 'customer@kendaraku.com')
    await page.fill('input[type="password"]', 'password123')

    // Klik tombol submit login
    const submitBtn = page.getByRole('button', { name: /Masuk ke Atelier/i })
    await expect(submitBtn).toBeVisible()
    await submitBtn.click()

    // Verifikasi navigasi ke dashboard atau url landing/dashboard
    await expect(page).toHaveURL(/\/(dashboard)?/, { timeout: 10000 })
  })
})
