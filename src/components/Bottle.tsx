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

/*
 * The generated photos carry a blank ivory label; the house name is printed on it here so the
 * copy stays in content.ts. The box is the label's position in the normalised 800x1200 PNGs.
 * Type is sized in cqw so it scales with the bottle, including under the turntable's transforms.
 */
function PrintedLabel({ scent }: { scent: Scent }) {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute left-[30.5%] top-[47%] flex h-[17.1%] w-[40.3%] flex-col items-center justify-center gap-[1.2cqw] text-[#2a0e14]"
    >
      <span className="font-serif text-[4.6cqw] leading-none tracking-[.12em]">NOCTELLE</span>
      <span className="text-[2.3cqw] font-normal leading-none tracking-[.18em]">{scent.name.toUpperCase()}</span>
    </div>
  )
}

export function Bottle({ scent, className = '' }: { scent: Scent; className?: string }) {
  return (
    <div className="relative h-full w-full [container-type:size]">
    <Photo
      src={assets.bottle(scent.id)}
      alt={`${scent.name} bottle`}
      className={`h-full w-full object-contain ${className}`}
      fallback={<DrawnBottle scent={scent} />}
      overlay={<PrintedLabel scent={scent} />}
    />
    </div>
  )
}
