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

/** The liquid's colour where the dive hands over to the collection: both sections meet on it, so there is no seam. */
export const seam = '#5c1220'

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
