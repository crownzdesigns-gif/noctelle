# Noctelle

A scroll-driven site for a fictional perfume house. Scroll to fall into the bottle, pass through the top, heart and base notes, then spin a turntable of the collection.

Live: https://noctelle.crownzdesigns.workers.dev

## Run it

```bash
npm install
npm run dev
```

## Deploy (Cloudflare Workers)

```bash
npm run build && npx wrangler deploy
```

Built with Vite, React 19, TypeScript and Tailwind CSS v4. The motion is hand-written `requestAnimationFrame`, with no animation library. Bottle and ingredient images are AI-generated; Noctelle is not a real brand.

`noctelle-prd.md` is the original build brief. The code has moved on from it (photo ingredients, auto-rotating turntable, a mouse-click fix).
