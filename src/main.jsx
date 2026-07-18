import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Sections below the hero are pinned/sized by GSAP ScrollTrigger and only
// reach their true height once the lazy-loaded page chunk and its layout
// effects have run. Left on the browser default ('auto'), a reload or
// back/forward navigation restores the old scrollY against that still-short
// document and can clamp the viewport at the footer. Managing it ourselves
// (see the explicit scrollTo in App.jsx) keeps loads landing at the top.
if ('scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual'
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
