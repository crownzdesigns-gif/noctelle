import { useEffect, useState } from 'react'
import { brand, footer, menu, nav } from './content'
import { Dive } from './components/Dive'
import { Turntable } from './components/Turntable'
import { Atelier, Gifting, Info } from './components/House'

export default function App() {
  const [bag, setBag] = useState<string[]>([])
  const inBag = new Set(bag)
  // Phone menu. Below md the four header links live in a full-screen sheet behind the header bar.
  const [menuOpen, setMenuOpen] = useState(false)
  useEffect(() => {
    if (!menuOpen) return
    const root = document.documentElement
    root.style.overflow = 'hidden' // the page must not scroll behind the sheet
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMenuOpen(false)
    // Rotating or resizing up to the desktop layout brings the inline links back, so close.
    const wide = window.matchMedia('(min-width: 768px)')
    const onWide = () => wide.matches && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    wide.addEventListener('change', onWide)
    return () => {
      root.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      wide.removeEventListener('change', onWide)
    }
  }, [menuOpen])
  const follow = () => {
    // Unlock scrolling before the browser follows the link, or the jump to the section is swallowed.
    document.documentElement.style.overflow = ''
    setMenuOpen(false)
  }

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
            <span className="block font-serif text-2xl tracking-[.18em] sm:text-3xl">{brand.name.toUpperCase()}</span>
            <span className="hidden text-[9px] uppercase tracking-[.4em] text-ivory/60 sm:block">{brand.sub}</span>
          </a>
          <div className="flex items-center gap-3 text-[11px] uppercase tracking-[.3em] text-ivory/70 md:gap-8">
            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              // -my-3 py-3 gives a 44px touch target without making the header bar taller
              className="-my-3 w-[4.75rem] py-3.5 text-right uppercase tracking-[.3em] text-ivory transition-[color,scale] duration-150 ease-out active:scale-[0.96] md:hidden"
            >
              {menuOpen ? menu.close : menu.open}
            </button>
            <span className="hidden gap-8 md:flex">
              {nav.slice(2).map((n) => (
                <a key={n.href} href={n.href} className="transition-colors duration-150 ease-out hover:text-ivory">{n.label}</a>
              ))}
            </span>
            <span aria-live="polite" className="whitespace-nowrap rounded-full border border-ivory/30 px-3 py-1.5 tabular-nums text-ivory">Bag · {bag.length}</span>
          </div>
        </div>

        {/* Phone menu sheet: sits behind the bar (-z-10 inside the header's layer), so the logo,
            the Close button and the bag stay where they are. Opacity and position are transitions,
            not keyframes, so tapping Menu twice quickly reverses cleanly. */}
        <nav
          id="mobile-menu"
          aria-label="Main"
          inert={!menuOpen}
          className={`fixed inset-0 -z-10 flex h-dvh flex-col justify-center overflow-hidden bg-night px-5 transition-[opacity,visibility] ease-out md:hidden ${menuOpen ? 'visible opacity-100 duration-300' : 'invisible opacity-0 duration-200'}`}
        >
          <div className="absolute left-1/2 top-1/2 h-[60%] w-[120%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-wine/60 blur-3xl" aria-hidden />
          <ul className="relative flex flex-col gap-2">
            {nav.map((n, i) => (
              <li
                key={n.href}
                // Links arrive one after another on open; on close they all leave at once.
                style={{ transitionDelay: menuOpen ? `${80 + i * 60}ms` : '0ms' }}
                className={`transition-[opacity,translate,filter] duration-500 ease-[cubic-bezier(0.2,0.7,0.2,1)] motion-reduce:transition-none ${menuOpen ? 'translate-y-0 opacity-100 blur-0' : 'translate-y-4 opacity-0 blur-[4px]'}`}
              >
                <a href={n.href} onClick={follow} className="block py-2 font-serif text-6xl italic leading-none text-ivory transition-colors duration-150 ease-out active:text-rose">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
          <p className="absolute inset-x-5 bottom-10 text-[9px] uppercase tracking-[.4em] text-ivory/50">{brand.sub}</p>
        </nav>
      </header>

      <main inert={menuOpen}>
        <Dive />
        <Turntable inBag={inBag} onAdd={add} />
        <Atelier />
        <Gifting inBag={inBag} onAdd={add} />
        <Info />
      </main>

      <footer inert={menuOpen} className="border-t border-white/10 bg-night px-5 py-10 sm:px-10">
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
