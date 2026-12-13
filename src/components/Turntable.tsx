import { useEffect, useRef, useState } from 'react'
import { collection, scents, seam } from '../content'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Bottle } from './Bottle'

const N = scents.length
const STEP = (Math.PI * 2) / N
/** Idle spin: one full turn every ~45s (a new bottle in front every ~9s) — a display, not a carousel. */
const IDLE_SPEED = 0.14
/** How long the table rests on a bottle after a drag, click or card hover before it turns again. */
const RESUME_DELAY = 3500
/** Drag sensitivity: one bottle per ~110px of drag at desktop widths. */
const DRAG_GAIN = STEP / 110
/** Ease factor per frame when snapping a chosen bottle to the front. */
const SNAP = 0.12

/*
 * Bottles sit on a ring. rot is the ring angle; bottle i is at θ = i·STEP − rot.
 * x = sin θ · R, depth = cos θ (1 = front). Depth drives scale, brightness and z-order.
 * Everything per-frame is written to style; React only learns which bottle is in front.
 */
export function Turntable({ inBag, onAdd }: { inBag: Set<string>; onAdd: (id: string) => void }) {
  const reduced = useReducedMotion()
  const stage = useRef<HTMLDivElement>(null)
  const items = useRef<(HTMLButtonElement | null)[]>([])
  const rot = useRef(0)
  // null = free (idle spin or mid-drag); a number = easing towards that ring angle.
  const target = useRef<number | null>(null)
  const dragging = useRef(false)
  /** True while the pointer or focus is on the detail card, so the bottle being read stays put. */
  const hold = useRef(false)
  const resumeAt = useRef(0)
  const reducedRef = useRef(reduced)
  reducedRef.current = reduced
  const [front, setFront] = useState(0)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let shownFront = -1
    let visible = false
    const paint = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      const canIdle = !reducedRef.current && !hold.current && !dragging.current
      if (target.current !== null) {
        rot.current += (target.current - rot.current) * SNAP
        if (Math.abs(target.current - rot.current) < 0.001) rot.current = target.current
        // Settled: after the rest period, let go and start turning again.
        if (rot.current === target.current && canIdle && now >= resumeAt.current) target.current = null
      } else if (canIdle) {
        rot.current += IDLE_SPEED * dt
      }
      const w = stage.current?.clientWidth ?? 800
      const R = Math.min(w * 0.36, 420)
      let best = 0
      let bestDepth = -2
      items.current.forEach((el, i) => {
        if (!el) return
        const th = i * STEP - rot.current
        const depth = Math.cos(th)
        const x = Math.sin(th) * R
        const scale = 0.62 + (depth + 1) * 0.24 // 0.62 at the back, 1.1 at the front
        const lift = (1 - depth) * -18 // back bottles sit slightly higher: we look down on the plinth
        el.style.transform = `translate3d(calc(-50% + ${x}px), ${lift}px, 0) scale(${scale})`
        el.style.zIndex = String(Math.round((depth + 1) * 50))
        el.style.filter = `brightness(${(0.45 + (depth + 1) * 0.3).toFixed(3)})`
        if (depth > bestDepth) {
          bestDepth = depth
          best = i
        }
      })
      if (best !== shownFront) {
        shownFront = best
        setFront(best)
      }
      raf = visible ? requestAnimationFrame(paint) : 0
    }
    // Only turn while on screen. Off screen the loop would still restyle five large images every
    // frame, which starves the browser's painter and leaves unpainted strips elsewhere on the page.
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      if (visible && !raf) {
        last = performance.now()
        raf = requestAnimationFrame(paint)
      }
    })
    io.observe(stage.current!)
    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
    }
  }, [])

  // Drag to spin; on release, snap to whichever bottle ended up nearest the front.
  useEffect(() => {
    const el = stage.current!
    let startX = 0
    let base = 0
    let pressed = false
    /** Movement before a press becomes a drag. Below it the press stays a click on the bottle. */
    const DRAG_SLOP = 6
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('[data-card]')) return
      pressed = true
      startX = e.clientX
    }
    const move = (e: PointerEvent) => {
      if (!pressed) return
      if (!dragging.current) {
        if (Math.abs(e.clientX - startX) < DRAG_SLOP) return
        // Capture only now: capturing on pointerdown retargets the click to the stage,
        // so a mouse click would never reach the bottle button.
        dragging.current = true
        target.current = null
        startX = e.clientX
        base = rot.current
        el.setPointerCapture(e.pointerId)
      }
      rot.current = base - (e.clientX - startX) * DRAG_GAIN
    }
    const up = () => {
      pressed = false
      if (!dragging.current) return
      dragging.current = false
      target.current = Math.round(rot.current / STEP) * STEP
      resumeAt.current = performance.now() + RESUME_DELAY
    }
    el.addEventListener('pointerdown', down)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', up)
    el.addEventListener('pointercancel', up)
    return () => {
      el.removeEventListener('pointerdown', down)
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', up)
      el.removeEventListener('pointercancel', up)
    }
  }, [])

  const bringToFront = (i: number) => {
    resumeAt.current = performance.now() + RESUME_DELAY
    // Shortest way round: pick the ring angle for bottle i closest to where we are now.
    const k = Math.round((rot.current - i * STEP) / (Math.PI * 2))
    target.current = i * STEP + k * Math.PI * 2
  }

  // Reading or buying from the card: settle on the nearest bottle and wait until they leave.
  const holdCard = (on: boolean) => {
    hold.current = on
    if (on && !dragging.current) target.current = Math.round(rot.current / STEP) * STEP
    resumeAt.current = performance.now() + (on ? 0 : RESUME_DELAY)
  }

  const s = scents[front]
  const added = inBag.has(s.id)

  return (
    <section id="collection" className="relative overflow-hidden px-5 py-24 sm:px-10"
      aria-labelledby="collection-title"
      // Still inside the bottle: starts on the dive's seam colour, glows behind the plinth, and
      // only sinks to night at the very bottom, where the footer begins.
      style={{
        background: `linear-gradient(to bottom, ${seam} 0%, transparent 22%, transparent 80%, #12060a 100%), radial-gradient(ellipse 90% 60% at 50% 50%, ${scents[0].liquid} 0%, #7a1528 45%, ${seam} 100%)`,
      }}
    >
      <div className="mx-auto max-w-7xl">
        <p className="text-[11px] uppercase tracking-[.35em] text-rose">{collection.eyebrow}</p>
        <h2 id="collection-title" className="mt-3 font-serif text-6xl italic text-ivory sm:text-8xl">{collection.title}</h2>
        <p className="mt-3 text-sm text-ivory/70">{collection.sub}</p>
      </div>

      <div ref={stage} className="relative mx-auto mt-6 h-[460px] max-w-6xl cursor-grab touch-pan-y select-none active:cursor-grabbing sm:h-[560px]" role="group" aria-label="Rotating display of the collection">
        {/* Marble plinth: an ellipse with veining drawn as gradients, plus a rim light */}
        <div className="absolute bottom-[6%] left-1/2 h-[26%] w-[92%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(ellipse_at_50%_35%,#3a1a20_0%,#1a0a0e_60%,#0b0306_100%)] shadow-[0_-2px_0_rgba(255,180,190,.25),0_40px_80px_rgba(0,0,0,.7)]" aria-hidden>
          <div className="absolute inset-0 rounded-[50%] opacity-50 [background:repeating-linear-gradient(115deg,transparent_0_38px,rgba(255,160,175,.12)_39px_40px,transparent_41px_90px)]" />
        </div>
        <div className="absolute bottom-[20%] left-1/2 h-[60%] w-[60%] -translate-x-1/2 rounded-full bg-rose/20 blur-3xl" aria-hidden />

        {scents.map((sc, i) => (
          <button
            key={sc.id}
            ref={(el) => {
              items.current[i] = el
            }}
            onClick={() => bringToFront(i)}
            aria-label={`${sc.name}, ${sc.family}. Bring to front.`}
            aria-pressed={front === i}
            className="absolute bottom-[14%] left-1/2 h-[46%] w-[clamp(90px,14vw,170px)] origin-bottom [will-change:transform,filter]"
          >
            <Bottle scent={sc} className="pointer-events-none drop-shadow-[0_20px_30px_rgba(0,0,0,.6)]" />
          </button>
        ))}
      </div>

      {/* Detail card for the bottle in front */}
      <div
        data-card
        className="relative z-10 mx-auto -mt-4 max-w-3xl"
        onPointerEnter={() => holdCard(true)}
        onPointerLeave={() => holdCard(false)}
        onFocus={() => holdCard(true)}
        onBlur={() => holdCard(false)}
      >
        <div key={s.id} className="rise grid gap-6 rounded-[28px] bg-white/5 p-6 text-ivory ring-1 ring-white/10 backdrop-blur sm:grid-cols-[1fr_auto] sm:p-8">
          <div>
            <p className="text-[11px] uppercase tracking-[.3em] text-rose">{s.family} · {s.size}</p>
            <h3 className="mt-2 font-serif text-5xl">{s.name}</h3>
            <p className="mt-2 text-sm text-ivory/75">{s.line}</p>
            <dl className="mt-5 grid grid-cols-3 gap-4 text-sm">
              {(['top', 'heart', 'base'] as const).map((k) => (
                <div key={k}>
                  <dt className="text-[10px] uppercase tracking-[.3em] text-ivory/50">{collection.notesLabel[k]}</dt>
                  <dd className="mt-1">{s.notes[k]}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="flex flex-col items-start justify-end gap-3 sm:items-end">
            <p className="font-serif text-4xl tabular-nums">€{s.price}</p>
            <button
              onClick={() => onAdd(s.id)}
              disabled={added}
              className="rounded-full bg-ivory px-6 py-3 text-xs font-medium uppercase tracking-[.25em] text-wine transition-[background-color,color,scale] duration-150 ease-out hover:bg-rose active:scale-[0.96] disabled:scale-100 disabled:bg-rose/40 disabled:text-ivory"
            >
              {added ? collection.added : collection.add}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
