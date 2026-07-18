import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, X } from 'lucide-react'
import { appName, appNameAr, legalNavItems } from '../constants/nav'
import { useLang } from '../context/LanguageContext'
import { getPublicPath } from '../utils/routing'
import { playMenuSound } from '../utils/menuAudio'
import googlePlayIconUrl from '../assets/google-play-svgrepo-com.svg'
import normalFaceUrl from '../assets/sad/normal.webp'
import happyFaceUrl from '../assets/sad/happy.webp'
import sadFace1Url from '../assets/sad/sad1.webp'
import sadFace2Url from '../assets/sad/sad2.webp'
import sadFace3Url from '../assets/sad/sad3.webp'
import sadFace4Url from '../assets/sad/sad4.webp'
import sadFace5Url from '../assets/sad/sad5.webp'
import sadFace6Url from '../assets/sad/sad6.webp'
import sadFace7Url from '../assets/sad/sad7.webp'
import './Footer.css'

const sadFaces = [sadFace1Url, sadFace2Url, sadFace3Url, sadFace4Url, sadFace5Url, sadFace6Url, sadFace7Url]

const noTexts = {
  en: [
    'No',
    "Please don't 🥺",
    'Bestie wait',
    'Not like this',
    "Don't press me",
    "Don't leave me",
    'Just try me',
    'Fun challenges inside',
    'You can earn rewards',
    'Your loss',
    "Don't break my heart",
    'One chance please',
    'Enoughhh',
    'Just press Yes',
    'Yes looks better 💚',
  ],
  ar: [
    'لا',
    'بليز لا 🥺',
    'يا خوك استنى',
    'مش هيك',
    'لا تضغطني',
    'لا تتركني',
    'جرّبني بس',
    'عندي تحديات حلوة',
    'ممكن تكسب مصاري',
    'انت الخسران',
    'لا تكسر بخاطري',
    'أنا بس بدي فرصة',
    'خلص بكفييي',
    'اضغط نعم وخلّصنا',
    'نعم أقربلك 💚',
  ],
}

const APP_URL = 'https://play.google.com/store/apps/details?id=com.ecopals.greenverse&hl=en'
const FLEE_COOLDOWN = 200

export default function Footer({ onNavigate }) {
  const { isAr } = useLang()
  const lang = isAr ? 'ar' : 'en'
  const [noAttempts, setNoAttempts] = useState(0)
  const [yesConfirmed, setYesConfirmed] = useState(false)
  const [noPos, setNoPos] = useState(null)
  const [reducedMotion, setReducedMotion] = useState(false)
  const downloadRef = useRef(null)
  const noRef = useRef(null)
  const lastFleeAtRef = useRef(0)

  useEffect(() => {
    const query = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => setReducedMotion(query.matches)
    update()
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    function handleResize() {
      setNoPos(null)
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const footerCopy = {
    appName: isAr ? appNameAr : appName,
    question: isAr ? 'راح تنزل تطبيقنا؟' : 'Would you download our app?',
    yes: isAr ? 'نعم' : 'Yes',
    yesNote: isAr ? 'اختيار موفق 💚' : 'Smart choice 💚',
    getOn: isAr ? 'متوفر على' : 'GET IT ON',
    googlePlay: isAr ? 'جوجل بلاي' : 'Google Play',
    legalLabel: isAr ? 'روابط قانونية' : 'Legal',
  }

  const noText = noTexts[lang][noAttempts % noTexts[lang].length]
  const face = yesConfirmed
    ? happyFaceUrl
    : noAttempts === 0
      ? normalFaceUrl
      : sadFaces[Math.min(noAttempts - 1, sadFaces.length - 1)]

  // On click, relocates the No button to whichever of several random spots
  // across the whole footer ends up farthest from its current position —
  // so it feels like it bolts somewhere new, not just a little dodge.
  function handleNoInteract() {
    const now = performance.now()
    if (now - lastFleeAtRef.current < FLEE_COOLDOWN) return
    lastFleeAtRef.current = now

    setNoAttempts((n) => n + 1)
    playMenuSound('close')

    if (reducedMotion) return
    const zone = downloadRef.current
    const btn = noRef.current
    if (!zone || !btn) return

    const zoneRect = zone.getBoundingClientRect()
    const btnRect = btn.getBoundingClientRect()
    const maxX = Math.max(0, zoneRect.width - btnRect.width)
    const maxY = Math.max(0, zoneRect.height - btnRect.height)
    if (maxX <= 0 && maxY <= 0) return

    const fromX = btnRect.left - zoneRect.left + btnRect.width / 2
    const fromY = btnRect.top - zoneRect.top + btnRect.height / 2

    let best = null
    let bestScore = -Infinity
    for (let i = 0; i < 10; i += 1) {
      const cx = Math.random() * maxX
      const cy = Math.random() * maxY
      const score = Math.hypot(cx + btnRect.width / 2 - fromX, cy + btnRect.height / 2 - fromY)
      if (score > bestScore) {
        bestScore = score
        best = { x: cx, y: cy }
      }
    }

    setNoPos(best)
  }

  function handleYes() {
    setYesConfirmed(true)
    playMenuSound('cta')
  }

  return (
    <footer className={`site-footer${isAr ? ' site-footer--ar' : ''}`} dir={isAr ? 'rtl' : 'ltr'} id="footer">
      <section className="footer-download" aria-labelledby="footer-download-title" ref={downloadRef}>
        <div className="footer-brand-lockup">
          <span className="footer-logo-shell" aria-hidden="true">
            <AnimatePresence>
              <motion.img
                key={face}
                src={face}
                alt=""
                className="footer-logo"
                initial={{ opacity: 0, scale: 0.6, rotate: -8 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                exit={{ opacity: 0, scale: 0.6, rotate: 8 }}
                transition={{ type: 'spring', stiffness: 380, damping: 20 }}
              />
            </AnimatePresence>
          </span>
          <p className="footer-app-name">{footerCopy.appName}</p>
        </div>

        <div className="footer-download-copy">
          <h2 id="footer-download-title">{footerCopy.question}</h2>

          <AnimatePresence mode="wait" initial={false}>
            {yesConfirmed ? (
              <motion.div
                className="footer-yes-panel"
                key="yes-panel"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="footer-yes-note">{footerCopy.yesNote}</p>
                <motion.a
                  className="footer-download-cta"
                  href={APP_URL}
                  rel="noopener noreferrer"
                  target="_blank"
                  onClick={() => playMenuSound('cta')}
                  onMouseEnter={() => playMenuSound('hover')}
                  onFocus={() => playMenuSound('hover')}
                  initial={{ opacity: 0, scale: 0.7, y: 14 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{ type: 'spring', stiffness: 320, damping: 20, delay: 0.08 }}
                  whileHover={{ y: -3, scale: 1.03 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <img className="footer-download-cta-icon" src={googlePlayIconUrl} alt="" />
                  <span className="footer-download-cta-text">
                    <small>{footerCopy.getOn}</small>
                    <strong>{footerCopy.googlePlay}</strong>
                  </span>
                </motion.a>
              </motion.div>
            ) : (
              <motion.div
                className="footer-choice-arena"
                key="choice-arena"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  className="footer-choice footer-choice--yes"
                  type="button"
                  onClick={handleYes}
                  onFocus={() => playMenuSound('hover')}
                  onMouseEnter={() => playMenuSound('hover')}
                >
                  <Check aria-hidden="true" size={19} />
                  <span>{footerCopy.yes}</span>
                </button>
                <button
                  className="footer-choice footer-choice--no"
                  ref={noRef}
                  style={
                    noPos
                      ? {
                          position: 'absolute',
                          left: 0,
                          top: 0,
                          transform: `translate(${noPos.x}px, ${noPos.y}px)`,
                        }
                      : undefined
                  }
                  type="button"
                  onClick={handleNoInteract}
                  onFocus={() => playMenuSound('hover')}
                >
                  <X aria-hidden="true" size={19} />
                  <span>{noText}</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <nav className="footer-legal" aria-label={footerCopy.legalLabel}>
        {legalNavItems.map((item) => (
          <a
            href={getPublicPath(item.path)}
            key={item.key}
            onClick={(event) => onNavigate(event, item.path)}
          >
            {isAr ? item.labelAr : item.label}
          </a>
        ))}
      </nav>
    </footer>
  )
}
