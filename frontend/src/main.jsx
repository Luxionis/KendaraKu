/**
 * Entry point utama React 19 Client untuk platform KendaraKu.
 * Menghubungkan virtual DOM React ke elemen HTML root dengan strict mode aktif.
 */
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
