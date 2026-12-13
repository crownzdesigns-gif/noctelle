import { useState } from 'react'
import { brand, footer, nav } from './content'
import { Dive } from './components/Dive'
import { Turntable } from './components/Turntable'
import { Atelier, Gifting, Info } from './components/House'

export default function App() {
  const [bag, setBag] = useState<string[]>([])
  const inBag = new Set(bag)
  const add = (id: string) => setBag((b) => (b.includes(id) ? b : [...b, id]))

  return (
    <div className="min-h-dvh">
      <header className="fixed inset-x-0 top-0 z-40 bg-gradient-to-b from-night/80 to-transparent">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-10">
          <nav aria-label="Main" className="hidden gap-8 text-[11px] uppercase tracking-[.3em] text-ivory/70 md:flex">
            {nav.slice(0, 2).map((n) => (
              <a key={n.href} href={n.href} className="transition-colors duration-150 ease-out hover:text-ivory">{n.label}</a>
            ))}
          </nav>
          <a href="#" className="text-center leading-none md:absolute md:left-1/2 md:-translate-x-1/2" aria-label={`${brand.name} home`}>
            <span className="block font-serif text-3xl tracking-[.18em]">{brand.name.toUpperCase()}</span>
            <span className="hidden text-[9px] uppercase tracking-[.4em] text-ivory/60 sm:block">{brand.sub}</span>
          </a>
          <div className="flex items-center gap-8 text-[11px] uppercase tracking-[.3em] text-ivory/70">
            <span className="hidden gap-8 md:flex">
              {nav.slice(2).map((n) => (
                <a key={n.href} href={n.href} className="transition-colors duration-150 ease-out hover:text-ivory">{n.label}</a>
              ))}
            </span>
            <span aria-live="polite" className="rounded-full border border-ivory/30 px-3 py-1.5 tabular-nums text-ivory">Bag · {bag.length}</span>
          </div>
        </div>
      </header>

      <main>
        <Dive />
        <Turntable inBag={inBag} onAdd={add} />
        <Atelier />
        <Gifting inBag={inBag} onAdd={add} />
        <Info />
      </main>

      <footer className="border-t border-white/10 bg-night px-5 py-10 sm:px-10">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 text-[11px] uppercase tracking-[.25em] text-ivory/50">
          <p className="font-serif text-2xl normal-case tracking-[.18em] text-ivory">{brand.name.toUpperCase()}</p>
          <ul className="flex flex-wrap gap-6">
            {footer.links.map((l) => (
              <li key={l.href}><a href={l.href} className="transition-colors duration-150 ease-out hover:text-ivory">{l.label}</a></li>
            ))}
          </ul>
          <p className="w-full normal-case tracking-normal">{footer.line}</p>
        </div>
      </footer>
    </div>
  )
}
