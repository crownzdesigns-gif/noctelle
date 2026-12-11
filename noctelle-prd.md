# NOCTELLE — Fall Into the Bottle · Perfume PRD + Build Prompt

> **One-shot build prompt.** Paste this whole file into Claude Code, Cursor, v0 or Bolt and follow it literally. Every file below is the real, complete source of a version that was built and tested (`tsc --noEmit` and `vite build` clean; Playwright-checked at 1440 × 900 and 390 × 844 with touch). Recreate the files exactly and you get the same site every time.

## What this project is

A night-time fragrance house in deep wine, with Cormorant Garamond italics and light Jost caps. The hero is **Rouge Hour**: a faceted bottle with a brass cap in a dark room. When you scroll, the bottle grows to fourteen times its size around its liquid, and **you fall in**. The screen floods ruby and a canvas of slowly rising ingredients appears.

The descent has three chapters, one per note. Top brings blood-orange slices and pink pepper. Heart brings Damask rose petals and saffron threads. Base brings oud shards and vanilla pods. Each ingredient set crossfades with the chapter while the copy changes. After the dive, **"Turn the table."**: five bottles stand on a round marble plinth that slowly turns. Drag it to spin, or click a bottle to bring it to the front. Its card shows the family, the notes, the price and "Add to bag".

## Part 1 — Product requirements

### Reference analysis

Source: Pola Naeem reel `DcobG4uhO-R` (the camera dives into the bottle, ingredients floating in the liquid) and Ascenta Studio reel `DfVPvDxxp61` ("After dark", bottles on a round marble plinth). The analysis comes from frames pulled across each reel.

| Time | What happens |
|---|---|
| Reel 1 · 0:00–0:01 | A laptop showing "ATELIER NOIR · NOLER No.07"; an amber bottle on cream. |
| Reel 1 · 0:01–0:03 | The cap lifts and the camera dives through the neck into the liquid. |
| Reel 1 · 0:03–0:07 | Inside amber liquid: lemon slices, rose petals, bubbles, then wood/vanilla sticks floating ("DISCOVER No.07"). |
| Reel 2 · 0:00 | "After dark." hero: a woman spraying perfume, magenta light. |
| Reel 2 · 0:02–0:18 | "The collection.": bottles on a round black-marble plinth; one comes forward with a detail chip ("Oud Minuit", "Rouge Noir", "Rose Paradis"). |

### What changes for this version

This is not a copy: the signature mechanic is kept and rebuilt around a new brand, with these changes:

- **Both mechanics in one journey** — The dive (story) leads into the turntable (shopping). One reference alone is either all mood or all catalogue.
- **Notes split into three chapters, each with its own ingredients** — Teaches the top/heart/base structure while you scroll, which is what fragrance shoppers want to know.
- **Ingredients drawn on canvas with deterministic seeds** — No stock footage; the same field on every load; it scales to any screen.
- **Drag-to-spin plinth with snap-to-bottle** — The reference only shows clicks. Dragging makes it feel physical.
- **Fictional house "Noctelle" (Paris — Lagos)** — Original names, notes and prices.

### Goals

1. The dive reads as one continuous camera move: the bottle covers the screen before the liquid colour takes over (no pop).
2. The canvas holds 60 fps on a mid-range laptop (34 particles per chapter, a single rAF that pauses off-screen).
3. Lint and build are clean, with no sideways scroll at 390 / 768 / 1280 / 1920 px.

### User flows

1. Land → read the hero → scroll → the bottle zooms → the liquid floods → Top chapter (citrus, pepper) → Heart (petals, saffron) → Base (wood, vanilla), with a progress bar of three ticks.
2. Continue to "Turn the table." → the plinth turns slowly → drag to spin; release snaps to the nearest bottle → or click any bottle to bring it forward → its card updates → "Add to bag" → the button reads "In your bag" and the header shows Bag · 1.

### Non-goals

- A real checkout or a sample quiz.
- WebGL liquid simulation.

### Checks that must pass before you call it done

- `npm run lint` (`tsc --noEmit`) and `npm run build` finish with zero errors.
- No sideways scroll (`document.documentElement.scrollWidth === innerWidth`) at 390, 768, 1280 and 1920 px.
- No console errors or page errors. (Google Fonts failing offline is fine.)
- The page works with **zero** files in `public/assets/`, because every image has a drawn fallback.
- At 14% progress the bottle is visibly zooming; at 36% the Top chapter shows citrus. At 62% Heart shows petals and saffron with citrus nearly gone; at 90% Base shows wood and vanilla.
- Clicking a back bottle rotates the shortest way round, and its card appears.
- Dragging horizontally on touch spins the plinth, while vertical page scroll still works (`touch-pan-y`).
- The canvas loop stops when the dive section is off-screen (IntersectionObserver).
- Reduced motion: particles are drawn static (no time drift), and the scroll still moves through the chapters.

## Part 2 — Build prompt

### How the page works — read this before touching any number

1. **The dive timeline** (520vh section, sticky stage): `p 0 → .24` scales the bottle by 1 + 13·easeIn(p/.24) around 50% 72% (the liquid's centre); `.16 → .26` fades in the flood gradient and the canvas; `.26 → 1` splits into three chapters. Each chapter's particle field gets weight `1 − |pos − (i + .5)| / .7`, so it owns its third and blends only at the borders.
2. **Particles** come from a seeded PRNG (mulberry32): position, size, rise speed, sway and spin. They rise with time *and* shift with scroll, so the liquid feels like it moves past you. Each shape (citrus wheel, petal, saffron thread, wood shard, vanilla pod, bubble) is a few canvas calls.
3. **The turntable** places bottle *i* at angle θ = i·72° − rot. x = sin θ·R and depth = cos θ, which drives scale (.62–1.1), brightness and z-index. Idle spin, drag, snap and click-to-front all just change `rot` or `target`; one rAF writes the styles.

### Reproduce this exactly

- Create every file in the **File** sections below with exactly the content shown. Do not "improve", restyle, rename, reorder or substitute anything.
- Do not add files, libraries, routers, state managers or animation libraries. The per-frame motion is hand-written rAF on purpose.
- Keep every `aria-*`, `role`, `inert`, focus style, `prefers-reduced-motion` branch and code comment. The comments explain why each magic number has its value.
- If you scaffold with a tool (`npm create vite`), delete its boilerplate (`App.css`, `assets/react.svg`, `public/vite.svg`, the default `App.tsx` contents) before adding these files.
- All copy and data live in `src/content.ts`. Edit there, never inline.

### Tech stack (required — do not substitute)

- Vite 6, React 19, TypeScript 5.7 (strict)
- Tailwind CSS v4 via `@tailwindcss/vite`, themed with an `@theme` block in `src/index.css` (no `tailwind.config.js`)
- Google Fonts loaded with `<link>` tags in `index.html`
- No other runtime dependencies

```json
{
  "name": "noctelle",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.0.0",
    "typescript": "~5.7.2",
    "vite": "^6.0.0"
  }
}
```

### Assets

Assets are optional. Without them every bottle is drawn in SVG (glass, liquid gradient, brass cap, label). Bottle PNGs must be **transparent, front-on, the cap at the top and the base at the bottom edge**, because the turntable stands them on their base.

| File | Aspect | Format | Subject |
|---|---|---|---|
| `public/assets/bottle-rouge-hour.png` | 2:3 | PNG, transparent | A thick rectangular glass perfume bottle with rounded corners filled with deep ruby-red liquid, a tall brushed-gold rectangular cap. |
| `public/assets/bottle-black-fig.png` | 2:3 | PNG, transparent | A thick rectangular glass perfume bottle with rounded corners filled with smoky plum-black liquid, a tall brushed-gold rectangular cap. |
| `public/assets/bottle-oud-lumiere.png` | 2:3 | PNG, transparent | A thick rectangular glass perfume bottle with rounded corners filled with glowing amber-gold liquid, a tall brushed-gold rectangular cap. |
| `public/assets/bottle-petal-static.png` | 2:3 | PNG, transparent | A thick rectangular glass perfume bottle with rounded corners filled with pale rose-pink liquid, a tall brushed-gold rectangular cap. |
| `public/assets/bottle-amber-cinema.png` | 2:3 | PNG, transparent | A thick rectangular glass perfume bottle with rounded corners filled with deep cognac-brown liquid, a tall brushed-gold rectangular cap. |

Never hotlink images from another site. Put the files in `public/assets/` with exactly these names; the code requests them and falls back to the drawn versions if a file is missing.

**How to generate them (Higgsfield → GPT Image 2.6, quality high, 2k).** Generate the first item in the table, use it as the image reference for the rest so the lighting and grade match, then append the master style to every subject below.

Master style:

```text
Luxury perfume product photography, front-on, centred, soft rim light, no text on the bottle except a small blank ivory label, isolated on a fully transparent background.
```

| File | `{SUBJECT}` |
|---|---|
| `bottle-rouge-hour.png` | A thick rectangular glass perfume bottle with rounded corners filled with deep ruby-red liquid, a tall brushed-gold rectangular cap. |
| `bottle-black-fig.png` | A thick rectangular glass perfume bottle with rounded corners filled with smoky plum-black liquid, a tall brushed-gold rectangular cap. |
| `bottle-oud-lumiere.png` | A thick rectangular glass perfume bottle with rounded corners filled with glowing amber-gold liquid, a tall brushed-gold rectangular cap. |
| `bottle-petal-static.png` | A thick rectangular glass perfume bottle with rounded corners filled with pale rose-pink liquid, a tall brushed-gold rectangular cap. |
| `bottle-amber-cinema.png` | A thick rectangular glass perfume bottle with rounded corners filled with deep cognac-brown liquid, a tall brushed-gold rectangular cap. |

Normalise each output before you drop it in (example):

```bash
magick in.png -trim +repage -resize 800x1200 -background none -gravity south -extent 800x1200 public/assets/bottle-rouge-hour.png
```

### Steps to build

1. Make an empty folder and create every file below at its exact path (also create the empty folder `public/assets/`).
2. Run `npm install`.
3. Run `npm run dev` and open the local URL.
4. Run `npm run lint && npm run build`; both must pass.
5. Optional: add the images from the Assets table to `public/assets/`, then follow the note in the Assets section about coordinates, if there is one.
6. Go through **Checks that must pass** at 390 px and at desktop width.

## File: `package.json`

```json
{
  "name": "noctelle",
  "private": true,
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "lint": "tsc --noEmit"
  },
  "dependencies": {
    "react": "^19.0.0",
    "react-dom": "^19.0.0"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.0.0",
    "@types/react": "^19.0.0",
    "@types/react-dom": "^19.0.0",
    "@vitejs/plugin-react": "^4.3.4",
    "tailwindcss": "^4.0.0",
    "typescript": "~5.7.2",
    "vite": "^6.0.0"
  }
}
```

## File: `index.html`

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta name="theme-color" content="#12060a" />
    <title>Noctelle — Fragrance after dark</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;1,400;1,500&family=Jost:wght@300;400;500&display=swap" rel="stylesheet" />
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

## File: `vite.config.ts`

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
})
```

## File: `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": [
      "ES2022",
      "DOM",
      "DOM.Iterable"
    ],
    "module": "ESNext",
    "moduleResolution": "bundler",
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "skipLibCheck": true,
    "isolatedModules": true,
    "noEmit": true,
    "types": [
      "vite/client"
    ]
  },
  "include": [
    "src"
  ]
}
```

## File: `.gitignore`

```
node_modules
dist
.DS_Store
```

## File: `src/main.tsx`

```tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

## File: `src/index.css`

```css
@import 'tailwindcss';

@theme {
  --font-serif: 'Cormorant Garamond', ui-serif, Georgia, serif;
  --font-sans: 'Jost', ui-sans-serif, system-ui, sans-serif;

  --color-night: #12060a;
  --color-wine: #4a0f1d;
  --color-rose: #e7a3b0;
  --color-ivory: #f6ece4;
}

html {
  background: var(--color-night);
  color: var(--color-ivory);
  font-family: var(--font-sans);
  font-weight: 300;
  -webkit-font-smoothing: antialiased;
}

body {
  margin: 0;
  overflow-x: hidden;
}

:focus-visible {
  outline: 1px solid var(--color-rose);
  outline-offset: 4px;
  border-radius: 6px;
}

@keyframes rise {
  from { opacity: 0; transform: translate3d(0, 18px, 0); filter: blur(4px); }
  to { opacity: 1; transform: translate3d(0, 0, 0); filter: blur(0); }
}

.rise {
  animation: rise 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

@media (prefers-reduced-motion: reduce) {
  .rise { animation: none !important; }
}
```

## File: `src/content.ts`

```ts
// Every word and every data item on the page lives here.

export type NoteShape = 'citrus' | 'pepper' | 'petal' | 'saffron' | 'wood' | 'vanilla' | 'bubble'

export type Scent = {
  id: string
  name: string
  family: string
  liquid: string
  /** Lighter tint of the liquid, used for glass highlights and the dive background. */
  glow: string
  price: number
  size: string
  line: string
  notes: { top: string; heart: string; base: string }
}

export const brand = { name: 'Noctelle', sub: 'Maison de parfum · Paris — Lagos' }

export const nav = ['Collection', 'The notes', 'Atelier', 'Gifting']

export const hero = {
  eyebrow: 'New · Extrait de parfum',
  title: ['Rouge', 'Hour'],
  line: 'The hour after the party, when the city is still warm.',
  scroll: 'Scroll to fall in',
  cta: 'Discover the collection',
}

/** The dive: three chapters, each with its own floating ingredients. */
export const dive: { id: 'top' | 'heart' | 'base'; label: string; title: string; body: string; shapes: NoteShape[] }[] = [
  { id: 'top', label: 'Top notes · the first ten minutes', title: 'Blood orange & pink pepper', body: 'Bright, a little sharp — the moment the door opens.', shapes: ['citrus', 'pepper', 'bubble'] },
  { id: 'heart', label: 'Heart notes · the next four hours', title: 'Damask rose & saffron', body: 'The rose turns velvet, the saffron turns it gold.', shapes: ['petal', 'saffron', 'bubble'] },
  { id: 'base', label: 'Base notes · what stays on your scarf', title: 'Oud, vanilla & tonka', body: 'Smoke and sweetness that lasts until morning.', shapes: ['wood', 'vanilla', 'bubble'] },
]

export const scents: Scent[] = [
  {
    id: 'rouge-hour',
    name: 'Rouge Hour',
    family: 'Amber floral',
    liquid: '#9e1b32',
    glow: '#e4566c',
    price: 245,
    size: '50 ml',
    line: 'Rose, saffron and a long, warm oud.',
    notes: { top: 'Blood orange, pink pepper', heart: 'Damask rose, saffron', base: 'Oud, vanilla, tonka' },
  },
  {
    id: 'black-fig',
    name: 'Black Fig',
    family: 'Green woody',
    liquid: '#3d2a3a',
    glow: '#8c6a86',
    price: 210,
    size: '50 ml',
    line: 'Fig leaf after rain, cedar and smoke.',
    notes: { top: 'Fig leaf, bergamot', heart: 'Violet, iris', base: 'Cedar, birch tar' },
  },
  {
    id: 'oud-lumiere',
    name: 'Oud Lumière',
    family: 'Woody oriental',
    liquid: '#b36a1d',
    glow: '#f0a95a',
    price: 295,
    size: '50 ml',
    line: 'Golden oud, honeyed and bright.',
    notes: { top: 'Cardamom, mandarin', heart: 'Honey, jasmine', base: 'Oud, amber, labdanum' },
  },
  {
    id: 'petal-static',
    name: 'Petal Static',
    family: 'Fresh floral',
    liquid: '#e7a0b2',
    glow: '#ffd6e0',
    price: 185,
    size: '50 ml',
    line: 'Peony on cold glass. Electric, soft, clean.',
    notes: { top: 'Lychee, pink grapefruit', heart: 'Peony, magnolia', base: 'White musk, ambrox' },
  },
  {
    id: 'amber-cinema',
    name: 'Amber Cinema',
    family: 'Gourmand',
    liquid: '#6e2a12',
    glow: '#c9643a',
    price: 230,
    size: '50 ml',
    line: 'Popcorn butter, leather seats, a red velvet curtain.',
    notes: { top: 'Salted butter, plum', heart: 'Leather, cacao', base: 'Benzoin, tonka, sandalwood' },
  },
]

export const collection = {
  eyebrow: 'The collection',
  title: 'Turn the table.',
  sub: 'Drag to spin. Choose a bottle to bring it forward.',
  add: 'Add to bag',
  added: 'In your bag',
  notesLabel: { top: 'Top', heart: 'Heart', base: 'Base' },
}

export const footer = {
  line: 'Noctelle is a fictional house made for a design study.',
  links: ['Boutiques', 'Samples', 'Care', 'Contact'],
}

export const assets = {
  /** Transparent PNG of each bottle, front-on, cap on. */
  bottle: (id: string) => `/assets/bottle-${id}.png`,
}
```

## File: `src/App.tsx`

```tsx
import { useState } from 'react'
import { brand, footer, nav } from './content'
import { Dive } from './components/Dive'
import { Turntable } from './components/Turntable'

export default function App() {
  const [bag, setBag] = useState<string[]>([])
  const inBag = new Set(bag)

  return (
    <div className="min-h-dvh">
      <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-night/80 to-transparent">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-10">
          <nav aria-label="Main" className="hidden gap-8 text-[11px] uppercase tracking-[.3em] text-ivory/70 md:flex">
            {nav.slice(0, 2).map((n) => (
              <a key={n} href={n === 'Collection' ? '#collection' : '#'} className="hover:text-ivory">{n}</a>
            ))}
          </nav>
          <a href="#" className="text-center leading-none md:absolute md:left-1/2 md:-translate-x-1/2" aria-label={`${brand.name} home`}>
            <span className="block font-serif text-3xl tracking-[.18em]">{brand.name.toUpperCase()}</span>
            <span className="hidden text-[9px] uppercase tracking-[.4em] text-ivory/60 sm:block">{brand.sub}</span>
          </a>
          <div className="flex items-center gap-8 text-[11px] uppercase tracking-[.3em] text-ivory/70">
            <span className="hidden gap-8 md:flex">
              {nav.slice(2).map((n) => (
                <a key={n} href="#" className="hover:text-ivory">{n}</a>
              ))}
            </span>
            <span aria-live="polite" className="rounded-full border border-ivory/30 px-3 py-1.5 text-ivory">Bag · {bag.length}</span>
          </div>
        </div>
      </header>

      <main>
        <Dive />
        <Turntable inBag={inBag} onAdd={(id) => setBag((b) => (b.includes(id) ? b : [...b, id]))} />
      </main>

      <footer className="border-t border-white/10 bg-night px-5 py-10 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[.25em] text-ivory/50">
          <p className="font-serif text-2xl normal-case tracking-[.18em] text-ivory">{brand.name.toUpperCase()}</p>
          <ul className="flex flex-wrap gap-6">
            {footer.links.map((l) => (
              <li key={l}><a href="#" className="hover:text-ivory">{l}</a></li>
            ))}
          </ul>
          <p className="w-full normal-case tracking-normal">{footer.line}</p>
        </div>
      </footer>
    </div>
  )
}
```

## File: `src/hooks/useReducedMotion.ts`

```ts
import { useEffect, useState } from 'react'

/** Tracks the OS "reduce motion" setting live, so every animation can branch on it. */
export function useReducedMotion(): boolean {
  const query = '(prefers-reduced-motion: reduce)'
  const [reduced, setReduced] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(query).matches,
  )
  useEffect(() => {
    const mq = window.matchMedia(query)
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}
```

## File: `src/lib/particles.ts`

```ts
import type { NoteShape } from '../content'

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
  depth: number // 0 far .. 1 near: drives blur-less size + alpha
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

const BASE_SIZE: Record<NoteShape, number> = { citrus: 70, pepper: 9, petal: 46, saffron: 26, wood: 64, vanilla: 90, bubble: 10 }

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
    }
  })
}

export function drawParticle(ctx: CanvasRenderingContext2D, p: Particle, x: number, y: number, s: number, a: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.rotate(a)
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
```

## File: `src/components/Bottle.tsx`

```tsx
import { assets, type Scent } from '../content'
import { Photo } from './Photo'

/** Drawn bottle used whenever /assets/bottle-{id}.png is missing: faceted glass, liquid, brass cap. */
function DrawnBottle({ scent }: { scent: Scent }) {
  const id = scent.id
  return (
    <svg viewBox="0 0 200 300" className="h-full w-full" role="img" aria-label={`${scent.name} bottle`}>
      <defs>
        <linearGradient id={`liq-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={scent.glow} />
          <stop offset="0.55" stopColor={scent.liquid} />
          <stop offset="1" stopColor="#12060a" />
        </linearGradient>
        <linearGradient id={`cap-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#7a5a2a" />
          <stop offset="0.4" stopColor="#f2d49a" />
          <stop offset="0.7" stopColor="#b88a45" />
          <stop offset="1" stopColor="#5a3f18" />
        </linearGradient>
        <linearGradient id={`glass-${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".35" />
          <stop offset="0.2" stopColor="#fff" stopOpacity=".05" />
          <stop offset="0.8" stopColor="#fff" stopOpacity=".02" />
          <stop offset="1" stopColor="#fff" stopOpacity=".25" />
        </linearGradient>
      </defs>
      {/* Cap */}
      <rect x="74" y="14" width="52" height="56" rx="4" fill={`url(#cap-${id})`} />
      <rect x="86" y="70" width="28" height="16" fill="#d9c7a3" opacity=".7" />
      {/* Thick glass body with liquid inside */}
      <rect x="28" y="84" width="144" height="200" rx="18" fill={scent.liquid} opacity=".35" />
      <rect x="40" y="104" width="120" height="166" rx="10" fill={`url(#liq-${id})`} />
      <rect x="28" y="84" width="144" height="200" rx="18" fill={`url(#glass-${id})`} stroke="rgba(255,255,255,.35)" strokeWidth="1.5" />
      {/* Label */}
      <rect x="62" y="160" width="76" height="40" fill="rgba(255,245,235,.9)" />
      <text x="100" y="178" textAnchor="middle" fontFamily="Cormorant Garamond, serif" fontSize="12" fill="#2a0e14" letterSpacing="1.5">NOCTELLE</text>
      <text x="100" y="192" textAnchor="middle" fontFamily="Jost, sans-serif" fontSize="6.5" fill="#2a0e14" letterSpacing="1.2">{scent.name.toUpperCase()}</text>
      {/* Edge glint */}
      <rect x="36" y="94" width="6" height="170" rx="3" fill="#fff" opacity=".35" />
    </svg>
  )
}

export function Bottle({ scent, className = '' }: { scent: Scent; className?: string }) {
  return (
    <Photo
      src={assets.bottle(scent.id)}
      alt={`${scent.name} bottle`}
      className={`h-full w-full object-contain ${className}`}
      fallback={<DrawnBottle scent={scent} />}
    />
  )
}
```

## File: `src/components/Dive.tsx`

```tsx
import { useEffect, useMemo, useRef, useState } from 'react'
import { dive, hero, scents } from '../content'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { drawParticle, makeField } from '../lib/particles'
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
        bottle.current.style.opacity = String(1 - clamp((p - DIVE_END * 0.8) / 0.06))
      }
      if (heroCopy.current) heroCopy.current.style.opacity = String(1 - clamp(p / 0.08))
      const flooded = clamp((p - 0.16) / 0.1)
      if (flood.current) flood.current.style.opacity = String(flooded)
      cv.style.opacity = String(flooded)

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
            drawParticle(ctx, pt, xx, yy * (h + 120) - 60, s, pt.angle + pt.spin * t)
            ctx.restore()
          }
        })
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
  }, [fields, reduced])

  const c = chapter >= 0 ? dive[chapter] : null

  return (
    <section ref={section} className="relative" style={{ height: '520vh' }} aria-label={`Inside ${scent.name}: its notes`}>
      <div className="sticky top-0 h-dvh overflow-hidden">
        {/* Room */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_70%,#3b0d18_0%,#12060a_65%)]" />
        {/* The liquid, once we are inside it */}
        <div
          ref={flood}
          className="absolute inset-0 opacity-0"
          style={{ background: `radial-gradient(ellipse at 50% 35%, ${scent.glow} 0%, ${scent.liquid} 45%, #2a060f 100%)` }}
        />
        <canvas ref={canvas} className="absolute inset-0 h-full w-full opacity-0" aria-hidden />

        {/* Bottle */}
        <div className="absolute inset-0 flex items-end justify-center pb-[7vh] md:items-center md:pb-0">
          <div ref={bottle} className="h-[52vh] w-[35vh] will-change-transform md:h-[64vh] md:w-[43vh]" style={{ transformOrigin: '50% 72%' }}>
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
                  <li key={d.id} className={`h-px w-12 ${i <= chapter ? 'bg-ivory' : 'bg-ivory/30'}`} />
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
```

## File: `src/components/Photo.tsx`

```tsx
import { useState, type ReactNode } from 'react'

type Props = {
  src: string
  alt: string
  className?: string
  /** Rendered when the asset file is missing, so the page works with zero assets. */
  fallback: ReactNode
  loading?: 'lazy' | 'eager'
}

/** Shows an optional asset from /public/assets and quietly swaps to a drawn fallback if it 404s. */
export function Photo({ src, alt, className = '', fallback, loading = 'lazy' }: Props) {
  const [failed, setFailed] = useState(false)
  if (failed) return <>{fallback}</>
  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      draggable={false}
      onError={() => setFailed(true)}
      className={className}
    />
  )
}
```

## File: `src/components/Turntable.tsx`

```tsx
import { useEffect, useRef, useState } from 'react'
import { collection, scents } from '../content'
import { useReducedMotion } from '../hooks/useReducedMotion'
import { Bottle } from './Bottle'

const N = scents.length
const STEP = (Math.PI * 2) / N
/** Idle spin: one full turn every ~70s — slow enough to read as a display, not a carousel. */
const IDLE_SPEED = 0.09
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
  const target = useRef<number | null>(0)
  const idle = useRef(!reduced)
  const [front, setFront] = useState(0)

  useEffect(() => {
    let raf = 0
    let last = performance.now()
    let shownFront = -1
    const paint = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (target.current !== null) {
        rot.current += (target.current - rot.current) * SNAP
        if (Math.abs(target.current - rot.current) < 0.001) rot.current = target.current
      } else if (idle.current) {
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
        el.style.filter = `brightness(${0.45 + (depth + 1) * 0.3})`
        if (depth > bestDepth) {
          bestDepth = depth
          best = i
        }
      })
      if (best !== shownFront) {
        shownFront = best
        setFront(best)
      }
      raf = requestAnimationFrame(paint)
    }
    raf = requestAnimationFrame(paint)
    return () => cancelAnimationFrame(raf)
  }, [])

  // Drag to spin; on release, snap to whichever bottle ended up nearest the front.
  useEffect(() => {
    const el = stage.current!
    let startX = 0
    let base = 0
    let dragging = false
    const down = (e: PointerEvent) => {
      if ((e.target as HTMLElement).closest('[data-card]')) return
      dragging = true
      idle.current = false
      target.current = null
      startX = e.clientX
      base = rot.current
      el.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (!dragging) return
      rot.current = base - (e.clientX - startX) * DRAG_GAIN
    }
    const up = () => {
      if (!dragging) return
      dragging = false
      target.current = Math.round(rot.current / STEP) * STEP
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
    idle.current = false
    // Shortest way round: pick the ring angle for bottle i closest to where we are now.
    const k = Math.round((rot.current - i * STEP) / (Math.PI * 2))
    target.current = i * STEP + k * Math.PI * 2
  }

  const s = scents[front]
  const added = inBag.has(s.id)

  return (
    <section id="collection" className="relative overflow-hidden bg-[radial-gradient(ellipse_at_50%_30%,#4a0f1d_0%,#12060a_70%)] px-5 py-24 sm:px-10" aria-labelledby="collection-title">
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
            className="absolute bottom-[14%] left-1/2 h-[46%] w-[clamp(90px,14vw,170px)] origin-bottom will-change-transform"
          >
            <Bottle scent={sc} className="pointer-events-none drop-shadow-[0_20px_30px_rgba(0,0,0,.6)]" />
          </button>
        ))}
      </div>

      {/* Detail card for the bottle in front */}
      <div data-card className="relative z-10 mx-auto -mt-4 max-w-3xl" aria-live="polite">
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
            <p className="font-serif text-4xl">€{s.price}</p>
            <button
              onClick={() => onAdd(s.id)}
              disabled={added}
              className="rounded-full bg-ivory px-6 py-3 text-xs font-medium uppercase tracking-[.25em] text-wine transition hover:bg-rose disabled:bg-rose/40 disabled:text-ivory"
            >
              {added ? collection.added : collection.add}
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
```

## Design notes (context, not instructions to change anything)

- The whole site lives at night: #12060a base, wine radial glows, ivory type, rose (#e7a3b0) for small caps.
- Chapter copy enters with a 4 px blur-to-sharp, like coming into focus underwater.
- Back bottles sit 18 px higher than the front one; the plinth is seen from above, so depth reads without 3D.
