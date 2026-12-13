import { atelier, collection, gifting, info, scents } from '../content'
import { Bottle } from './Bottle'

// The sections the header and footer links lead to. They sit on the page's night background
// with a soft wine glow, the same room the hero bottle stands in.

const eyebrow = 'text-[11px] uppercase tracking-[.35em] text-rose'
const title = 'mt-3 font-serif text-5xl italic leading-[.95] text-ivory sm:text-7xl'

export function Atelier() {
  return (
    <section id="atelier" className="relative overflow-hidden bg-night px-5 py-28 sm:px-10" aria-labelledby="atelier-title">
      <div className="absolute left-[-10%] top-1/2 h-[70%] w-[55%] -translate-y-1/2 rounded-full bg-wine/50 blur-3xl" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-14 md:grid-cols-2 md:items-end">
        <div>
          <p className={eyebrow}>{atelier.eyebrow}</p>
          <h2 id="atelier-title" className={title}>{atelier.title}</h2>
          <p className="mt-6 max-w-md text-base text-ivory/75">{atelier.body}</p>
        </div>
        <dl className="divide-y divide-white/10 border-y border-white/10">
          {atelier.facts.map((f) => (
            <div key={f.label} className="flex items-baseline justify-between gap-6 py-5">
              <dt className="order-2 text-right text-sm text-ivory/70">{f.label}</dt>
              <dd className="order-1 font-serif text-4xl tabular-nums text-ivory sm:text-5xl">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function Gifting({ inBag, onAdd }: { inBag: Set<string>; onAdd: (id: string) => void }) {
  const set = gifting.set
  const added = inBag.has(set.id)
  return (
    <section id="gifting" className="relative overflow-hidden bg-night px-5 py-28 sm:px-10" aria-labelledby="gifting-title">
      <div className="absolute right-[-10%] top-1/2 h-[70%] w-[55%] -translate-y-1/2 rounded-full bg-wine/50 blur-3xl" aria-hidden />
      <div className="relative mx-auto grid max-w-7xl gap-14 md:grid-cols-2 md:items-center">
        <div>
          <p className={eyebrow}>{gifting.eyebrow}</p>
          <h2 id="gifting-title" className={title}>{gifting.title}</h2>
          <p className="mt-6 max-w-md text-base text-ivory/75">{gifting.body}</p>
        </div>
        <div className="rounded-[28px] bg-white/5 p-6 text-ivory ring-1 ring-white/10 sm:p-8">
          {/* The whole collection in a row, standing in for the five vials */}
          <div className="flex items-end justify-center gap-[3%] px-2" aria-hidden>
            {scents.map((sc) => (
              <div key={sc.id} className="aspect-[2/3] w-[17%]">
                <Bottle scent={sc} className="drop-shadow-[0_12px_18px_rgba(0,0,0,.5)]" />
              </div>
            ))}
          </div>
          <div className="mt-8 flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="text-[11px] uppercase tracking-[.3em] text-rose">{set.detail}</p>
              <h3 className="mt-2 font-serif text-4xl">{set.name}</h3>
              <p className="mt-2 text-sm text-ivory/75">{set.line}</p>
            </div>
            <div className="flex flex-col items-start gap-3 sm:items-end">
              <p className="font-serif text-4xl tabular-nums">€{set.price}</p>
              <button
                onClick={() => onAdd(set.id)}
                disabled={added}
                className="rounded-full bg-ivory px-6 py-3 text-xs font-medium uppercase tracking-[.25em] text-wine transition-[background-color,color,scale] duration-150 ease-out hover:bg-rose active:scale-[0.96] disabled:scale-100 disabled:bg-rose/40 disabled:text-ivory"
              >
                {added ? collection.added : collection.add}
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export function Info() {
  return (
    <section className="bg-night px-5 pb-24 pt-4 sm:px-10" aria-label="Visiting, samples, care and contact">
      <div className="mx-auto grid max-w-7xl gap-x-10 gap-y-10 border-t border-white/10 pt-14 sm:grid-cols-2 lg:grid-cols-4">
        {info.map((i) => (
          <div key={i.id} id={i.id} className="scroll-mt-32">
            <h2 className={eyebrow}>{i.title}</h2>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-ivory/75">{i.body}</p>
          </div>
        ))}
      </div>
    </section>
  )
}
