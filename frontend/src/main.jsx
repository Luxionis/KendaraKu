/**
 * Entry point utama React 19 Client untuk platform KendaraKu.
 * Menghubungkan virtual DOM React ke elemen HTML root dengan strict mode aktif.
 */
import { Component, StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import './index.css'
import App from './App.jsx'

class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, errorInfo) {
    console.error('KendaraKu App Error:', error, errorInfo)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0B0C0E] text-[#F5F5F7] flex flex-col items-center justify-center p-6 font-sans">
          <div className="w-full max-w-md rounded-3xl border border-white/10 bg-[#141416] p-8 shadow-2xl text-center">
            <span className="block font-mono text-xs uppercase tracking-widest text-[#D90429]">
              TERJADI KENDALA SISTEM
            </span>
            <h1 className="mt-2 text-xl font-bold font-display text-white">
              Gagal Memuat Antarmuka
            </h1>
            <p className="mt-3 text-xs leading-relaxed text-[#9DA1AD]">
              {this.state.error?.message || 'Terjadi kesalahan saat memuat komponen dashboard.'}
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => window.location.reload()}
                className="rounded-xl bg-[#D90429] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#b00320] transition cursor-pointer"
              >
                Muat Ulang
              </button>
              <a
                href="/"
                className="rounded-xl border border-white/10 bg-white/5 px-5 py-2.5 text-xs font-mono text-[#F5F5F7] hover:bg-white/10 transition cursor-pointer"
              >
                Ke Beranda
              </a>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
