# Slice: shell (render + controls + page)

Project root: `C:\Users\SCora\Documents\Repositories\canvas-automata`
Create exactly four files: `index.html`, `src/render.mjs`, `src/main.mjs`, `tools/serve.mjs`. Touch nothing else.
Existing modules you wire up (may Read): `src/engines/{life,wireworld,ant,sand}.mjs` (each exports pure `step(grid, meta)`), `src/seeds.mjs` (exports `lifeSeed()`, `wireworldSeed()`, `antSeed()`, `sandSeed()`, each → `{grid, meta}`; grid = `{w, h, cells}` row-major).

**Hard seam: engine and render never mix.** Engines are already pure; render/main must never reimplement or alter rules — they only call `step` and draw.

## src/render.mjs

```js
export function draw(ctx, grid, palette, cellSize) { ... }
```
Fill the full canvas with `palette[0]`, then for each nonzero cell fill a `cellSize`×`cellSize` rect at `(x*cellSize, y*cellSize)` with `palette[cells[y*w+x]]`. No DOM queries, no engine imports — ctx in, pixels out.

## src/main.mjs

Scene registry (order fixed — this is the selector order):

```js
const SCENES = {
  life:      { label: "Conway's Life", seed: lifeSeed,      step: lifeStep,      cellSize: 8, palette: ['#101014', '#4ade80'] },
  wireworld: { label: 'Wireworld',     seed: wireworldSeed, step: wireworldStep, cellSize: 16, palette: ['#101014', '#7c5a1e', '#60a5fa', '#f8fafc'] },
  ant:       { label: "Langton's Ant", seed: antSeed,       step: antStep,       cellSize: 6, palette: ['#101014', '#f59e0b'],
               overlay: (ctx, meta, cs) => { /* fill a #ef4444 rect at (meta.ant.x*cs, meta.ant.y*cs), cs×cs */ } },
  sand:      { label: 'Falling Sand',  seed: sandSeed,      step: sandStep,      cellSize: 10, palette: ['#101014', '#6b7280', '#eab308', '#3b82f6'] },
};
```

Behavior:
- State: current scene key, current `{grid, meta}`, `playing` boolean (start **paused**).
- `render()`: resize canvas to `grid.w*cellSize` × `grid.h*cellSize`, call `draw`, then scene's `overlay(ctx, meta, cellSize)` if present.
- Controls (ids fixed): `<select id="scene">` (options from SCENES, labels shown), `<button id="play">` (text `Play` when paused / `Pause` when playing, toggles), `<button id="step">` (one `step` + render; works while paused), `<button id="reset">` (fresh seed, paused, render).
- Play loop: `requestAnimationFrame`; one `step` + render per frame while playing.
- Scene change: load fresh seed, pause, render.
- URL params (read once on load): `?scene=<key>` selects initial scene (default `life`); `?steps=N` synchronously advances N steps before the first render, then stays paused. After processing params, set `window.__ready = true` (screenshot hook).
- No randomness anywhere.

## index.html

Single page, no build step, no external resources. `<title>canvas-automata</title>`. Dark background (`#18181b`), light text. Layout: a header row with the title, the scene `<select>`, and the three buttons; below it the `<canvas id="canvas">` centered, `max-width: 100%`. Minimal inline CSS, system font stack. Load with `<script type="module" src="./src/main.mjs"></script>`.

## tools/serve.mjs

Zero-dependency static file server (node:http + node:fs). Serves files relative to the project root (`path.join(root, decodeURIComponent(url.pathname))`, default `/` → `/index.html`, strip query string). Content types: `.html` text/html, `.mjs`/`.js` text/javascript, `.css` text/css, `.png` image/png; else application/octet-stream. 404 on missing/traversal (`..` rejected). Port: `--port <n>` argv, default 8123. Print `listening on <port>` once ready.

Do not add other files, dependencies, or a package.json. Do not run anything.
