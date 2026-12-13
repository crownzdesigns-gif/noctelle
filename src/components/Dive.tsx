import { useEffect, useMemo, useRef, useState } from 'react'
import { dive, hero, scents, seam } from '../content'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { drawParticle, loadSprites, makeField, type Sprites } from '../lib/particles'
import { Bottle } from './Bottle'

const clamp = (v: number) => Math.min(1, Math.max(0, v))
const easeIn = (t: number) => t * t * t

/*
 * "Fall into the bottle". The section is 520vh tall with a sticky stage. Scroll progress p:
 *   0 → .24   the bottle grows ×1 → ×14 around the liquid's centre (we pass through the glass)
 *   .16 → .26 the liquid colour floods the screen and the ingredient canvas fades in
 *   .26 → 1   three chapters (top / heart / base), each owning a third of the remaining scroll.
 * Each chapter has its own particle field; fields crossfade by distance from the chapter centre.
 * Scroll writes into refs; one rAF loop paints the bottle transform and the canvas.
 */
const DIVE_END = 0.24
const CHAPTER_START = 0.26
const BOTTLE_ZOOM = 13

export function Dive() {
  const reduced = useReducedMotion()
  const scent = scents[0]
  const section = useRef<HTMLElement>(null)
  const bottle = useRef<HTMLDivElement>(null)
  const heroCopy = useRef<HTMLDivElement>(null)
  const flood = useRef<HTMLDivElement>(null)
  const canvas = useRef<HTMLCanvasElement>(null)
  const progress = useRef(0)
  const [chapter, setChapter] = useState(-1)
  const fields = useMemo(() => dive.map((c, i) => makeField(c.shapes, 34, 11 + i * 97)), [])

  useEffect(() => {
    const el = section.current!
    const cv = canvas.current!
    const ctx = cv.getContext('2d')!
    let raf = 0
    let running = false
    let lastChapter = -2
    const start = performance.now()
    let sprites: Sprites = {}

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1)
      cv.width = cv.clientWidth * dpr
      cv.height = cv.clientHeight * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const frame = (now: number) => {
      raf = 0
      const rect = el.getBoundingClientRect()
      const p = clamp(-rect.top / (el.offsetHeight - window.innerHeight))
      progress.current = p

      const z = easeIn(clamp(p / DIVE_END))
      if (bottle.current) {
        bottle.current.style.transform = `scale(${1 + BOTTLE_ZOOM * z})`
        const bottleOpacity = 1 - clamp((p - DIVE_END * 0.8) / 0.06)
        bottle.current.style.opacity = String(bottleOpacity)
        // Once faded out, drop it entirely: a 14x-scaled invisible layer is still work for the compositor.
        bottle.current.style.visibility = bottleOpacity > 0 ? 'visible' : 'hidden'
      }
      if (heroCopy.current) heroCopy.current.style.opacity = String(1 - clamp(p / 0.08))
      const flooded = clamp((p - 0.16) / 0.1)
      if (flood.current) {
        flood.current.style.opacity = String(flooded)
        flood.current.style.visibility = flooded > 0 ? 'visible' : 'hidden'
      }
      cv.style.opacity = String(flooded)
      cv.style.visibility = flooded > 0 ? 'visible' : 'hidden'

      // Chapter weights: 1 at the chapter's centre, gone 0.7 chapter-widths away, so each
      // chapter owns its screen and only blends with its neighbour around the boundary.
      const span = (1 - CHAPTER_START) / dive.length
      const pos = (p - CHAPTER_START) / span // 0..3
      const idx = p < CHAPTER_START ? -1 : Math.min(dive.length - 1, Math.floor(pos))
      if (idx !== lastChapter) {
        lastChapter = idx
        setChapter(idx)
      }

      const w = cv.clientWidth
      const h = cv.clientHeight
      ctx.clearRect(0, 0, w, h)
      if (flooded > 0) {
        const t = reduced ? 0 : (now - start) / 1000
        const scale = w / 1440 + 0.35
        fields.forEach((field, ci) => {
          const weight = clamp(1 - Math.abs(Math.max(0, pos) - (ci + 0.5)) / 0.7) * flooded
          if (weight <= 0.01) return
          for (const pt of field) {
            // Rise with time + a nudge from scroll so the liquid feels like it moves past you.
            const yy = ((pt.y - pt.speed * t - p * 0.6 * (0.4 + pt.depth)) % 1 + 1) % 1
            const xx = pt.x * w + Math.sin(t * 0.6 + pt.angle) * pt.sway
            const s = pt.size * scale
            ctx.save()
            ctx.globalAlpha = weight
            drawParticle(ctx, pt, xx, yy * (h + 120) - 60, s, pt.angle + pt.spin * t, sprites)
            ctx.restore()
          }
        })
        // Dissolve the ingredients into the seam colour at the bottom edge, so the section end
        // does not cut them off. Done in the canvas: a CSS mask would be re-composited every frame.
        const fade = ctx.createLinearGradient(0, h * 0.82, 0, h)
        fade.addColorStop(0, 'rgba(0,0,0,0)')
        fade.addColorStop(1, 'rgba(0,0,0,1)')
        ctx.globalCompositeOperation = 'destination-out'
        ctx.fillStyle = fade
        ctx.fillRect(0, h * 0.82, w, h * 0.18)
        ctx.globalCompositeOperation = 'source-over'
      }
      if (running && !reduced) raf = requestAnimationFrame(frame)
    }

    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const io = new IntersectionObserver(([entry]) => {
      running = entry.isIntersecting
      if (running) kick()
    })
    io.observe(el)
    resize()
    kick()
    // Repaint as each photo arrives (matters under reduced motion, where nothing else redraws).
    sprites = loadSprites(scent.liquid, kick)
    const onResize = () => {
      resize()
      kick()
    }
    window.addEventListener('scroll', kick, { passive: true })
    window.addEventListener('resize', onResize)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      window.removeEventListener('scroll', kick)
      window.removeEventListener('resize', onResize)
    }
  }, [fields, reduced, scent.liquid])

  const c = chapter >= 0 ? dive[chapter] : null

  return (
    <section ref={section} className="relative" style={{ height: '520vh' }} aria-label={`Inside ${scent.name}: its notes`}>
      {/* Where "The notes" in the header lands: 160vh into the 420vh of scroll is p = .38, the middle
          of the first chapter, so you arrive with the top notes fully on screen. */}
      <span id="notes" className="pointer-events-none absolute left-0 top-[160vh]" aria-hidden />
      <div className="sticky top-0 h-dvh overflow-hidden">
        {/* Room */}
        {/* The top edge fades to exactly the page background (night), so when the browser rubber-bands
            past the top of the page the area it reveals joins the room with no visible line. */}
        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,#12060a_0%,transparent_38%),radial-gradient(ellipse_at_50%_70%,#3b0d18_0%,#12060a_65%)]" />
        {/* The liquid, once we are inside it */}
        <div
          ref={flood}
          className="absolute inset-0 opacity-0"
          style={{ background: `linear-gradient(to bottom, transparent 72%, ${seam} 100%), radial-gradient(ellipse at 50% 35%, ${scent.glow} 0%, ${scent.liquid} 45%, #2a060f 100%)` }}
        />
        <canvas ref={canvas} className="absolute inset-0 h-full w-full opacity-0" aria-hidden />

        {/* Bottle. Deliberately not a promoted layer (no will-change) and nothing but an image inside:
            a 14x-scaled layer with live text makes the browser rasterise it at enormous size, run out
            of tile memory and leave unpainted strips across the hero. */}
        <div className="absolute inset-0 flex items-end justify-center pb-[7vh] md:items-center md:pb-0">
          <div ref={bottle} className="h-[52vh] w-[35vh] md:h-[64vh] md:w-[43vh]" style={{ transformOrigin: '50% 72%' }}>
            <Bottle scent={scent} />
          </div>
        </div>

        {/* Hero copy */}
        <div ref={heroCopy} className="pointer-events-none absolute inset-x-0 top-0 mx-auto flex max-w-7xl justify-between gap-6 px-5 pt-28 sm:px-10">
          <div>
            <p className="text-[11px] uppercase tracking-[.35em] text-rose">{hero.eyebrow}</p>
            <h1 className="mt-4 font-serif text-7xl font-light italic leading-[.85] text-ivory sm:text-[9rem]">
              {hero.title[0]}
              <br />
              <span className="not-italic">{hero.title[1]}</span>
            </h1>
          </div>
          <div className="hidden max-w-xs self-end pb-6 text-right md:block">
            <p className="font-serif text-2xl italic text-ivory/90">{hero.line}</p>
            <p className="mt-6 text-[11px] uppercase tracking-[.35em] text-rose">{hero.scroll} ↓</p>
          </div>
        </div>

        {/* Chapter copy */}
        <div className="absolute inset-x-0 bottom-0 mx-auto max-w-7xl px-5 pb-10 sm:px-10" aria-live="polite">
          {c && (
            <div key={c.id} className="rise max-w-lg text-ivory">
              <p className="text-[11px] uppercase tracking-[.3em] text-ivory/75">{c.label}</p>
              <h2 className="mt-3 font-serif text-5xl leading-none sm:text-7xl">{c.title}</h2>
              <p className="mt-3 text-sm text-ivory/85 sm:text-base">{c.body}</p>
              <ol className="mt-6 flex gap-2" aria-hidden>
                {dive.map((d, i) => (
                  <li key={d.id} className={`h-px w-12 transition-colors duration-300 ease-out ${i <= chapter ? 'bg-ivory' : 'bg-ivory/30'}`} />
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
