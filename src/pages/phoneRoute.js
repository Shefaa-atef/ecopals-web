import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export const MODEL_POSES = {
  landscape: {
    depthMotion: 0,
    depthAutoMotion: 1,
    depthPointerX: 0,
    depthPointerY: 0,
    rotationX: Math.PI / 2,
    rotationY: Math.PI / 2,
    rotationZ: 0,
    positionX: 0,
    positionY: 0,
    positionZ: 0,
    scale: 2.08,
    floatAmount: 1,
  },
  portrait: {
    depthMotion: 0,
    depthAutoMotion: 1,
    depthPointerX: 0,
    depthPointerY: 0,
    rotationX: Math.PI / 2,
    rotationY: 0,
    rotationZ: 0,
    positionX: 0,
    positionY: 0,
    positionZ: 0,
    scale: 2.08,
    floatAmount: 1,
  },
}

const MODEL_KEYS = [
  'depthMotion',
  'depthAutoMotion',
  'depthPointerX',
  'depthPointerY',
  'rotationX',
  'rotationY',
  'rotationZ',
  'positionX',
  'positionY',
  'positionZ',
  'scale',
  'floatAmount',
]

export const phoneDescription = {
  ar: {
    kicker: '\u0637\u0627\u0642\u0629 \u0623\u0631\u0636',
    title: '\u0627\u062c\u0639\u0644 \u0627\u0644\u0623\u0631\u0636 \u0633\u0639\u064a\u062f\u0629',
    body: '\u0634\u062e\u0635\u064a\u0629 \u0627\u064a\u0643\u0648\u0628\u0627\u0644\u0632 \u062a\u0639\u0643\u0633 \u0627\u0647\u062a\u0645\u0627\u0645\u0643 \u0628\u0627\u0644\u0628\u064a\u0626\u0629. \u0623\u0639\u062f \u0627\u0644\u062a\u062f\u0648\u064a\u0631\u060c \u0648\u0641\u0631 \u0627\u0644\u0645\u0627\u0621\u060c \u0648\u0623\u0646\u062c\u0632 \u0627\u0644\u062a\u062d\u062f\u064a\u0627\u062a \u0627\u0644\u0628\u064a\u0626\u064a\u0629 \u0644\u062a\u0631\u062a\u0641\u0639 \u0637\u0627\u0642\u062a\u0647\u0627 \u0645\u0646 \u0627\u0644\u062d\u0632\u0646 \u0625\u0644\u0649 \u0627\u0644\u0633\u0639\u0627\u062f\u0629.',
  },
  en: {
    kicker: 'Earthie energy',
    title: 'Make Earthie happy',
    body: 'Earthie reflects your daily care for the planet. Recycle, save water, and complete eco challenges so Earthie grows from sad to happy.',
  },
}

export function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max)
}

function smoothStep(value) {
  const t = clamp(value, 0, 1)
  return t * t * (3 - 2 * t)
}

function lerp(from, to, progress) {
  return from + (to - from) * progress
}

function readNumber(value, fallback) {
  if (value == null || value === '') return fallback
  const nextValue = Number(value)
  return Number.isFinite(nextValue) ? nextValue : fallback
}

function readCssNumber(anchor, propertyName, fallback) {
  const nextValue = Number.parseFloat(window.getComputedStyle(anchor).getPropertyValue(propertyName))
  return Number.isFinite(nextValue) ? nextValue : fallback
}

function readScreenProgress(anchor) {
  const section = anchor.closest('section') ?? anchor
  const rect = section.getBoundingClientRect()
  const sectionTop = rect.top + window.scrollY
  const viewportCenter = window.scrollY + window.innerHeight * 0.5
  const start = sectionTop + rect.height * 0.18
  const end = sectionTop + rect.height * 0.82

  return smoothStep((viewportCenter - start) / Math.max(end - start, 1))
}

function readModelPose(anchor) {
  const orientation = anchor.dataset.phoneOrientation === 'portrait' ? 'portrait' : 'landscape'
  const basePose = MODEL_POSES[orientation]

  return MODEL_KEYS.reduce((pose, key) => {
    const dataKey = `phone${key.charAt(0).toUpperCase()}${key.slice(1)}`
    pose[key] = readNumber(anchor.dataset[dataKey], basePose[key])
    return pose
  }, {})
}

// --phone-route-offset-y only ever changes at CSS breakpoints (never set via
// the data-phone-route-offset-y attribute), so re-reading it with
// getComputedStyle on every anchor on every scroll frame is pure waste and
// forces a style recalc during scroll. Cache it per anchor and only
// re-resolve when the caller invalidates the cache (on resize).
function readOffsetY(anchor, offsetYCache) {
  if (offsetYCache.has(anchor)) return offsetYCache.get(anchor)

  const value = anchor.dataset.phoneRouteOffsetY != null
    ? readNumber(anchor.dataset.phoneRouteOffsetY, 0)
    : readCssNumber(anchor, '--phone-route-offset-y', 0)

  offsetYCache.set(anchor, value)
  return value
}

function readAnchorPose(anchor, offsetYCache) {
  const rect = anchor.getBoundingClientRect()
  const scrollTop = window.scrollY

  return {
    anchor: rect.top + scrollTop + rect.height * 0.5,
    content: anchor.dataset.phoneContent || 'earthie-video',
    cssRotate: readNumber(anchor.dataset.phoneRotate, 0),
    height: rect.height,
    model: readModelPose(anchor),
    offsetY: readOffsetY(anchor, offsetYCache),
    opacity: readNumber(anchor.dataset.phoneOpacity, 1),
    screenProgress: readScreenProgress(anchor),
    width: rect.width,
    x: rect.left + rect.width * 0.5,
    y: rect.top + rect.height * 0.5,
  }
}

function getPinBounds(anchorEl) {
  const triggers = ScrollTrigger.getAll()

  for (let i = 0; i < triggers.length; i += 1) {
    const st = triggers[i]
    const pinnedEl = st.pin

    if (
      pinnedEl &&
      (pinnedEl === anchorEl || pinnedEl.contains(anchorEl)) &&
      Number.isFinite(st.start) &&
      Number.isFinite(st.end) &&
      st.end > st.start
    ) {
      return { start: st.start, end: st.end }
    }
  }

  return null
}

// Every other anchor (hero, community — anything not GSAP-pinned) is a single
// point in the document, so lerpPhonePose only ever produces that exact pose
// at one specific scroll pixel; for the entire rest of that section's height
// the phone is mid-blend toward whichever neighboring anchor is next, and
// never actually shows its own declared pose. Hold it instead for a window
// centered on the section's own midpoint, expressed directly in anchor units
// (i.e. already comparable to viewportCenter, unlike pinBounds below which
// are raw scrollY thresholds).
//
// Kept narrow (35%-65%, not e.g. 18%-82%) on purpose: every non-held pixel
// between two anchors is lerp'd every scroll frame, so the size of that gap
// is also the size of the window the carefully-tuned per-handoff easing
// curves (isChallengesHandoff, isRecyclePortalHandoff, etc. below) have to
// work with. Shrinking those gaps too aggressively compresses that whole
// choreography into fewer scroll pixels, which makes the one-frame render
// lag inherent to any rAF-driven scroll animation cover a much bigger
// fraction of the transition — visible as a "jump" during fast scrolling
// even though the same lag is imperceptible at a slow scroll speed.
function getSectionHoldRange(anchorEl) {
  const section = anchorEl.closest('section') ?? anchorEl
  const rect = section.getBoundingClientRect()
  const sectionTop = rect.top + window.scrollY
  const start = sectionTop + rect.height * 0.35
  const end = sectionTop + rect.height * 0.65

  return end > start ? { start, end, pinEnd: null } : null
}

// Sections pinned by ScrollTrigger (about/challenges/recycle-portal) freeze their
// DOM rect in the viewport while window.scrollY keeps advancing, so a live
// getBoundingClientRect() + scrollY reading drifts continuously for the whole
// pinned scroll range instead of staying put. Anchor such elements to GSAP's own
// stable start/end scroll positions instead, as a matching entry + exit pair with
// identical poses — that holds the section's pose for its entire pin duration and
// only resumes lerping toward the next anchor once the pin actually releases.
function getHoldRange(anchorEl) {
  const pinBounds = getPinBounds(anchorEl)
  if (!pinBounds) return getSectionHoldRange(anchorEl)

  const halfViewport = window.innerHeight * 0.5
  return {
    start: pinBounds.start + halfViewport,
    end: pinBounds.end + halfViewport,
    pinStart: pinBounds.start,
    pinEnd: pinBounds.end,
  }
}

// Once scroll passes the pin's end, the element un-pins and returns to normal
// document flow, so its live rect starts drifting away again immediately (it's
// no longer glued to the viewport). The exit pose needs to stay frozen at what
// the section looked like right as the pin released, so we cache the live
// reading and reuse that snapshot once we're past it, instead of re-measuring
// a rect that's no longer parked.
//
// Only cache while scroll is genuinely INSIDE [pinStart, pinEnd] — GSAP only
// applies position:fixed during that window, so that's the only time a live
// read reflects the pinned on-screen position. Caching on every read up to
// pinEnd (as opposed to strictly within [pinStart, pinEnd]) would also cache
// reads taken before the pin even starts — e.g. at page load, scrollY is 0
// for every pin on the page, however far down. If the user then scrolls fast
// enough to jump clean over a pin's active range in a single frame (no read
// ever lands inside it), that stale pre-pin reading — the element's natural,
// unpinned position, not its pinned one — gets reused as the "frozen" exit
// pose, producing a wildly wrong position/size for the rest of the session.
function expandAnchorPose(anchorEl, pinRectCache, offsetYCache) {
  const holdRange = getHoldRange(anchorEl)

  if (!holdRange) return [readAnchorPose(anchorEl, offsetYCache)]

  const isPinned = holdRange.pinStart != null
  const isPastPin = isPinned && window.scrollY > holdRange.pinEnd
  const isWithinPin = isPinned && !isPastPin && window.scrollY >= holdRange.pinStart
  const pose = isPastPin
    ? pinRectCache.get(anchorEl) ?? readAnchorPose(anchorEl, offsetYCache)
    : readAnchorPose(anchorEl, offsetYCache)

  if (isWithinPin) pinRectCache.set(anchorEl, pose)

  return [
    { ...pose, anchor: holdRange.start },
    { ...pose, anchor: holdRange.end },
  ]
}

function lerpModelPose(from, to, progress) {
  const pose = MODEL_KEYS.reduce((nextPose, key) => {
    nextPose[key] = lerp(from[key], to[key], progress)
    return nextPose
  }, {})
  const manualDepthSource = to.depthAutoMotion === 0 ? to : from.depthAutoMotion === 0 ? from : null

  if (manualDepthSource) {
    pose.depthAutoMotion = manualDepthSource.depthAutoMotion
    pose.depthPointerX = manualDepthSource.depthPointerX
    pose.depthPointerY = manualDepthSource.depthPointerY
  }

  return pose
}

function isDescriptionCommunityHandoff(from, to) {
  return from.content === 'app-description' && to.content?.startsWith('community-')
}

function isChallengesHandoff(to) {
  return to.content?.startsWith('challenges-')
}

function isRecyclePortalHandoff(to) {
  return to.content === 'recycle-portal'
}

function getHandoffContent(from, to, progress) {
  if (isRecyclePortalHandoff(to)) {
    return progress < 0.28 ? from.content : to.content
  }

  if (!isDescriptionCommunityHandoff(from, to)) {
    return progress < 0.5 ? from.content : to.content
  }

  if (progress < 0.1) return from.content
  if (progress < 0.80) return 'blank-screen'
  return to.content
}

function lerpPhonePose(from, to, progress) {
  const isCommunityHandoff = isDescriptionCommunityHandoff(from, to)
  const isChallengeHandoff = isChallengesHandoff(to)
  const isRecycleHandoff = isRecyclePortalHandoff(to)
  const motionProgress = isCommunityHandoff
    ? smoothStep((progress - 0.1) / 0.9)
    : isRecycleHandoff
      ? smoothStep((progress - 0.08) / 0.72)
    : progress
  const xProgress = isChallengeHandoff
    ? smoothStep((progress - 0.18) / 0.34)
    : isRecycleHandoff
      ? smoothStep((progress - 0.04) / 0.62)
    : motionProgress
  const content = getHandoffContent(from, to, progress)

  return {
    content,
    cssRotate: lerp(from.cssRotate, to.cssRotate, motionProgress),
    height: lerp(from.height, to.height, motionProgress),
    model: lerpModelPose(from.model, to.model, motionProgress),
    offsetY: lerp(from.offsetY, to.offsetY, motionProgress),
    opacity: lerp(from.opacity, to.opacity, motionProgress),
    screenProgress: content === to.content ? to.screenProgress : from.screenProgress,
    width: lerp(from.width, to.width, motionProgress),
    x: lerp(from.x, to.x, xProgress),
    y: lerp(from.y, to.y, motionProgress),
  }
}

function getFallbackPose() {
  return {
    content: 'earthie-video',
    cssRotate: 0,
    height: 520,
    model: MODEL_POSES.landscape,
    offsetY: 0,
    opacity: 0,
    screenProgress: 0,
    width: 920,
    x: typeof window === 'undefined' ? 640 : window.innerWidth / 2,
    y: typeof window === 'undefined' ? 360 : window.innerHeight / 2,
  }
}

export function usePhoneRoute(routeKey) {
  const [pose, setPose] = useState(getFallbackPose)
  const rafRef = useRef(null)
  const timeoutRef = useRef(null)

  useEffect(() => {
    const pinRectCache = new WeakMap()
    let offsetYCache = new WeakMap()
    const delayedReadTimeouts = []
    const runScheduledRead = () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }

      readRoute()
    }

    function readRoute() {
      const anchors = [...document.querySelectorAll('.phone-scene-anchor')]
        .flatMap((anchorEl) => expandAnchorPose(anchorEl, pinRectCache, offsetYCache))
        .filter((anchor) => anchor.width > 0 && anchor.height > 0)
        .sort((a, b) => a.anchor - b.anchor)

      if (anchors.length === 0) {
        setPose(getFallbackPose())
        return
      }

      const viewportCenter = window.scrollY + window.innerHeight * 0.5

      if (anchors.length === 1) {
        const distance = Math.abs(viewportCenter - anchors[0].anchor)
        const visibleRange = window.innerHeight * 0.8
        const opacity = smoothStep(1 - distance / visibleRange)
        setPose({ ...anchors[0], opacity })
        return
      }

      if (viewportCenter <= anchors[0].anchor) {
        setPose(anchors[0])
        return
      }

      if (viewportCenter >= anchors[anchors.length - 1].anchor) {
        const lastAnchor = anchors[anchors.length - 1]
        const distance = viewportCenter - lastAnchor.anchor
        const visibleRange = window.innerHeight * 0.75
        const opacity = lastAnchor.opacity * smoothStep(1 - distance / visibleRange)
        setPose({ ...lastAnchor, opacity })
        return
      }

      for (let i = 0; i < anchors.length - 1; i += 1) {
        const current = anchors[i]
        const next = anchors[i + 1]

        if (viewportCenter >= current.anchor && viewportCenter <= next.anchor) {
          const progress = smoothStep((viewportCenter - current.anchor) / (next.anchor - current.anchor))
          setPose(lerpPhonePose(current, next, progress))
          return
        }
      }
    }

    function scheduleRead() {
      if (rafRef.current || timeoutRef.current) return

      rafRef.current = window.requestAnimationFrame(runScheduledRead)
      timeoutRef.current = window.setTimeout(runScheduledRead, 80)
    }

    function handleResize() {
      offsetYCache = new WeakMap()
      scheduleRead()
    }

    readRoute()
    window.addEventListener('scroll', scheduleRead, { passive: true })
    window.addEventListener('resize', handleResize)
    window.addEventListener('hashchange', scheduleRead)
    window.addEventListener('load', scheduleRead)
    window.addEventListener('phone-route-refresh', scheduleRead)
      ;[80, 240, 650, 1200].forEach((delay) => {
        delayedReadTimeouts.push(window.setTimeout(scheduleRead, delay))
      })

    return () => {
      if (rafRef.current) {
        window.cancelAnimationFrame(rafRef.current)
        rafRef.current = null
      }

      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current)
        timeoutRef.current = null
      }

      delayedReadTimeouts.forEach((timeoutId) => {
        window.clearTimeout(timeoutId)
      })

      window.removeEventListener('scroll', scheduleRead)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('hashchange', scheduleRead)
      window.removeEventListener('load', scheduleRead)
      window.removeEventListener('phone-route-refresh', scheduleRead)
    }
  }, [routeKey])

  return pose
}
