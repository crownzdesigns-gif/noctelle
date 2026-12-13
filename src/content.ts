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

export const brand = { name: 'Noctelle', sub: 'Maison de parfum · Paris' }

export const menu = { open: 'Menu', close: 'Close' }

/** Header links. Each href is the id of a section on the page. */
export const nav = [
  { label: 'Collection', href: '#collection' },
  { label: 'The notes', href: '#notes' },
  { label: 'Atelier', href: '#atelier' },
  { label: 'Gifting', href: '#gifting' },
]

export const hero = {
  eyebrow: 'New · Extrait de parfum',
  title: ['Rouge', 'Hour'],
  line: 'Damask rose, warm saffron and smoky oud. A rich floral scent for evenings out.',
  scroll: 'Explore the notes',
  cta: 'Discover the collection',
}

/** The dive: three chapters, each with its own floating ingredients. */
export const dive: { id: 'top' | 'heart' | 'base'; label: string; title: string; body: string; shapes: NoteShape[] }[] = [
  { id: 'top', label: 'Top notes · the first impression', title: 'Blood orange & pink pepper', body: 'Juicy blood orange opens the scent, with a fresh, spicy touch of pink pepper.', shapes: ['citrus', 'pepper', 'bubble'] },
  { id: 'heart', label: 'Heart notes · as the scent settles', title: 'Damask rose & saffron', body: 'Damask rose comes through as the citrus softens, warmed by saffron.', shapes: ['petal', 'saffron', 'bubble'] },
  { id: 'base', label: 'Base notes · the lingering scent', title: 'Oud, vanilla & tonka', body: 'Smoky oud settles into soft vanilla and tonka, leaving a warm, sweet finish.', shapes: ['wood', 'vanilla', 'bubble'] },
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
    line: 'Rich rose and saffron with a warm, smoky oud base.',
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
    line: 'Fresh fig leaf and soft florals over smoky cedar.',
    notes: { top: 'Fig leaf, bergamot', heart: 'Violet, iris', base: 'Cedar, birch tar' },
  },
  {
    id: 'oud-lumiere',
    name: 'Oud Lumière',
    family: 'Woody amber',
    liquid: '#b36a1d',
    glow: '#f0a95a',
    price: 295,
    size: '50 ml',
    line: 'Warm oud and honey, lifted by mandarin and cardamom.',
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
    line: 'Fresh peony and magnolia with grapefruit and soft white musk.',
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
    line: 'Salted butter and plum, with leather, cacao and creamy sandalwood.',
    notes: { top: 'Salted butter, plum', heart: 'Leather, cacao', base: 'Benzoin, tonka, sandalwood' },
  },
]

/** The liquid's colour where the dive hands over to the collection: both sections meet on it, so there is no seam. */
export const seam = '#5c1220'

export const collection = {
  eyebrow: 'The collection',
  title: 'Find your scent.',
  sub: 'Drag to browse, then select a bottle to explore its notes.',
  add: 'Add to bag',
  added: 'In your bag',
  notesLabel: { top: 'Top', heart: 'Heart', base: 'Base' },
}

export const footer = {
  line: 'Noctelle is a concept fragrance house. Products are for demonstration.',
  links: [
    { label: 'Boutiques', href: '#boutiques' },
    { label: 'Samples', href: '#samples' },
    { label: 'Care', href: '#care' },
    { label: 'Contact', href: '#contact' },
  ],
}

export const atelier = {
  eyebrow: 'Atelier',
  title: 'Made slowly, in small batches.',
  body: 'Every Noctelle fragrance is blended by hand and left to rest for six weeks before bottling, so the notes have time to settle into each other.',
  facts: [
    { value: '20%', label: 'Perfume oil in every extrait' },
    { value: '6 weeks', label: 'Resting time before bottling' },
    { value: '5', label: 'Scents in the collection' },
  ],
}

export const gifting = {
  eyebrow: 'Gifting',
  title: 'Give all five.',
  body: 'Not sure which scent they will love? The Discovery Set holds the whole collection, so they can try each one and choose.',
  set: {
    id: 'discovery-set',
    name: 'Discovery Set',
    detail: '5 × 2 ml · gift-wrapped',
    line: 'All five scents in travel vials, with a handwritten note.',
    price: 45,
  },
}

/** The footer links land here: four short answers, one per link. */
export const info = [
  { id: 'boutiques', title: 'Boutiques', body: 'Visit the Paris atelier by appointment, Tuesday to Saturday.' },
  { id: 'samples', title: 'Samples', body: 'Every order can include two free 1 ml samples of your choice.' },
  { id: 'care', title: 'Care', body: 'Keep your bottle capped, and away from heat and direct sunlight.' },
  { id: 'contact', title: 'Contact', body: 'Questions about a scent or an order? Write to hello@noctelle.example.' },
]

export const assets = {
  /** Transparent PNG of each bottle, front-on, cap on. The label text is printed into the image. */
  bottle: (id: string) => `/assets/bottle-${id}.png`,
  /** Transparent cut-out photos of each ingredient. A shape with no loadable photo is drawn instead. */
  notes: {
    citrus: ['/assets/note-citrus.webp'],
    pepper: ['/assets/note-pepper.webp'],
    petal: ['/assets/note-petal-1.webp', '/assets/note-petal-2.webp'],
    saffron: ['/assets/note-saffron.webp'],
    wood: ['/assets/note-wood.webp'],
    vanilla: ['/assets/note-vanilla.webp'],
  } as Partial<Record<NoteShape, string[]>>,
}
