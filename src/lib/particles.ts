import { assets, type NoteShape } from '../content'

// Ingredients floating in the liquid. Each particle has a fixed seed so the field is the same
// on every load; it rises slowly (things float up in perfume), sways and spins.

export type Particle = {
  shape: NoteShape
  x: number // 0..1 of width
  y: number // 0..1 of height
  size: number // px at 1440 wide, scaled by width
  speed: number // fraction of height per second
  sway: number
  spin: number
  angle: number
  depth: number // 0 far .. 1 near: drives size, alpha and focus
  variant: number // which photo of the shape to use
}

/** Tiny deterministic PRNG (mulberry32) so layouts are stable between reloads. */
function rng(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Longest side in px at 1440 wide. Sized for the photos: a pod is long, a peppercorn is tiny.
const BASE_SIZE: Record<NoteShape, number> = { citrus: 92, pepper: 13, petal: 68, saffron: 46, wood: 88, vanilla: 150, bubble: 10 }

export function makeField(shapes: NoteShape[], count: number, seed: number): Particle[] {
  const r = rng(seed)
  return Array.from({ length: count }, (_, i) => {
    const shape = shapes[i % shapes.length]
    const depth = r()
    return {
      shape,
      x: r(),
      y: r(),
      size: BASE_SIZE[shape] * (0.55 + depth * 0.9),
      speed: 0.015 + r() * 0.035,
      sway: 6 + r() * 18,
      spin: (r() - 0.5) * 0.6,
      angle: r() * Math.PI * 2,
      depth,
      // Index-based, not from the PRNG, so the seeded layout stays exactly as it was.
      variant: Math.floor(i / shapes.length),
    }
  })
}

/*
 * Photo sprites. Each photo is pre-rendered once into three focus levels, so the per-frame cost
 * is a single drawImage and no canvas filter runs inside the animation loop:
 *   far   — blurred and tinted towards the liquid (it is seen through more perfume)
 *   focus — sharp
 *   near  — large and soft, like something drifting just past the lens
 */
const SPRITE_PX = 448
const LEVELS = [
  { blur: 3, tint: 0.34 },
  { blur: 0, tint: 0.1 },
  { blur: 6, tint: 0.04 },
] as const
type Sprite = { levels: HTMLCanvasElement[]; ratio: number; pad: number }
export type Sprites = Partial<Record<NoteShape, Sprite[]>>

const levelFor = (depth: number) => (depth < 0.3 ? 0 : depth < 0.82 ? 1 : 2)

function bake(img: HTMLImageElement, tintColor: string): Sprite {
  const k = SPRITE_PX / Math.max(img.naturalWidth, img.naturalHeight)
  const w = Math.round(img.naturalWidth * k)
  const h = Math.round(img.naturalHeight * k)
  const pad = 24 // room for the blur to spread without being clipped
  const levels = LEVELS.map(({ blur, tint }) => {
    const c = document.createElement('canvas')
    c.width = w + pad * 2
    c.height = h + pad * 2
    const g = c.getContext('2d')!
    if (blur) g.filter = `blur(${blur}px)`
    g.drawImage(img, pad, pad, w, h)
    g.filter = 'none'
    g.globalCompositeOperation = 'source-atop'
    g.globalAlpha = tint
    g.fillStyle = tintColor
    g.fillRect(0, 0, c.width, c.height)
    return c
  })
  return { levels, ratio: h / w, pad: pad / w }
}

/** Loads every ingredient photo; calls onChange as each one becomes drawable. Missing files are skipped. */
export function loadSprites(tintColor: string, onChange: () => void): Sprites {
  const out: Sprites = {}
  for (const [shape, urls] of Object.entries(assets.notes) as [NoteShape, string[]][]) {
    urls.forEach((url, i) => {
      const img = new Image()
      img.decoding = 'async'
      img.onload = () => {
        const list = (out[shape] ??= [])
        list[i] = bake(img, tintColor)
        onChange()
      }
      img.src = url
    })
  }
  return out
}

export function drawParticle(ctx: CanvasRenderingContext2D, p: Particle, x: number, y: number, s: number, a: number, sprites?: Sprites) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
  const loaded = sprites?.[p.shape]?.filter(Boolean)
  if (loaded?.length) {
    const sp = loaded[p.variant % loaded.length]
    // s is the longest side of the photo itself; the baked canvas carries extra padding.
    const w = sp.ratio > 1 ? s / sp.ratio : s
    const h = w * sp.ratio
    const pad = sp.pad * w
    ctx.globalAlpha *= 0.62 + p.depth * 0.38
    if (p.variant % 2) ctx.scale(-1, 1)
    ctx.drawImage(sp.levels[levelFor(p.depth)], -w / 2 - pad, -h / 2 - pad, w + pad * 2, h + pad * 2)
    ctx.restore()
    return
  }
  // Multiply, so the caller's chapter weight still applies. Near particles are more opaque.
  ctx.globalAlpha *= 0.35 + p.depth * 0.6
  switch (p.shape) {
    case 'citrus': {
      ctx.fillStyle = '#f39a3c'
      ctx.beginPath(); ctx.arc(0, 0, s / 2, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#ffc77a'
      ctx.beginPath(); ctx.arc(0, 0, s / 2.4, 0, Math.PI * 2); ctx.fill()
      ctx.strokeStyle = 'rgba(255,240,210,.9)'; ctx.lineWidth = Math.max(1, s / 40)
      for (let i = 0; i < 8; i++) { ctx.beginPath(); ctx.moveTo(0, 0); const t = (i / 8) * Math.PI * 2; ctx.lineTo(Math.cos(t) * s / 2.4, Math.sin(t) * s / 2.4); ctx.stroke() }
      break
    }
    case 'pepper':
      ctx.fillStyle = '#e0627b'
      ctx.beginPath(); ctx.arc(0, 0, s / 2, 0, Math.PI * 2); ctx.fill()
      break
    case 'petal': {
      const g = ctx.createLinearGradient(-s / 2, 0, s / 2, 0)
      g.addColorStop(0, '#f2a3ad'); g.addColorStop(1, '#c23a52')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.moveTo(0, -s / 2)
      ctx.bezierCurveTo(s / 1.6, -s / 2.5, s / 2.2, s / 2, 0, s / 2)
      ctx.bezierCurveTo(-s / 2.2, s / 2, -s / 1.6, -s / 2.5, 0, -s / 2)
      ctx.fill()
      break
    }
    case 'saffron':
      ctx.strokeStyle = '#e2461f'; ctx.lineWidth = Math.max(1.5, s / 9); ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(-s / 2, 0); ctx.quadraticCurveTo(0, -s / 4, s / 2, 0); ctx.stroke()
      break
    case 'wood':
      ctx.fillStyle = '#3a1d10'
      ctx.fillRect(-s / 2, -s / 14, s, s / 7)
      ctx.fillStyle = '#5a3020'
      ctx.fillRect(-s / 2, -s / 14, s, s / 28)
      break
    case 'vanilla':
      ctx.strokeStyle = '#1e0f08'; ctx.lineWidth = Math.max(2, s / 18); ctx.lineCap = 'round'
      ctx.beginPath(); ctx.moveTo(-s / 2, 0); ctx.bezierCurveTo(-s / 6, -s / 8, s / 6, s / 8, s / 2, 0); ctx.stroke()
      break
    case 'bubble':
      ctx.strokeStyle = 'rgba(255,235,230,.8)'; ctx.lineWidth = 1
      ctx.beginPath(); ctx.arc(0, 0, s / 2, 0, Math.PI * 2); ctx.stroke()
      ctx.fillStyle = 'rgba(255,255,255,.7)'
      ctx.beginPath(); ctx.arc(-s / 6, -s / 6, s / 8, 0, Math.PI * 2); ctx.fill()
      break
  }
  ctx.restore()
}
