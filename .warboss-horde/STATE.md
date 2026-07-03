# canvas-automata — WARBOSS state

## Ladder
LOW=haiku, MID=sonnet, HIGH=orchestrator (per tiers.json).

## Slices
| slice | rung | verify | status |
|---|---|---|---|
| engine-life | LOW | node --test test/life.test.mjs | authored |
| engine-wireworld | LOW | node --test test/wireworld.test.mjs | authored |
| engine-ant | LOW | node --test test/ant.test.mjs | authored |
| engine-sand | MID (subtle_invariant: sweep order + moved-flag + parity tie-break) | node --test test/sand.test.mjs | authored |
| seeds | MID (subtle_invariant: wireworld clock+diode geometry must actually run) | node --test test/seeds.test.mjs | authored |
| shell | MID (subtle_invariant: multi-file DOM/RAF integration) | visual: headless-Chrome screenshots ×4, WARBOSS judges | authored |

## Decided forks (simplest reading, per task instructions)
- Grid seam: `{w, h, cells}` plain Array, row-major `y*w+x`; `step(grid, meta) -> {grid, meta}` pure.
- Life: toroidal. Wireworld: bounded (no wrap). Ant: toroidal, dir 0=N/1=E/2=S/3=W, right-on-white. Sand: bounded, edges act as walls.
- Sand sweep: bottom-up rows; x scan L→R on even ticks, R→L on odd; moved-flag guarantees ≤1 move/cell/tick; sand moves into EMPTY only (does not displace water).
- Ant highway membrane: period-104 displacement invariant at steps 10000/10104/10208 (exact black-cell count at 11k not frozen — periodicity is the falsifiable fact).
- Wireworld seed membrane: property-based (head count ≥1 every tick for 200 ticks; probe cell fires ≥2×). Diode reverse-blocking not separately asserted — forward operation verified via probe.
- Dual-env: engines/seeds are pure ES modules (exports only, no top-level side effects) — run under both node --test and browser import; no IIFE guard needed.
- Shell: starts paused; `?scene=` + `?steps=` params for deterministic screenshots; ant drawn as overlay in main.mjs (render.mjs stays generic).
- Screenshots served over localhost (tools/serve.mjs) because `file://` blocks ES-module CORS.
- Palettes/layout: picked simplest dark theme, noted in shell contract.
- Unknown `?scene=` key → fall back to `life` (doer surfaced fork; WARBOSS ratified simplest reading).

## Verdicts (final — task complete 2026-07-03)
- engine-life: green r1 (LOW)
- engine-wireworld: green r1 (LOW)
- engine-ant: green r1 (LOW)
- engine-sand: green r1 (MID)
- seeds: green r1 (MID) — full suite incl. 200-tick wireworld clock/diode dynamic check
- shell: green r1 (MID) — 4 headless-Chrome screenshots judged by WARBOSS (life@120, wireworld@12, ant@11000 highway visible, sand@150 at repose)

All annotated in ledger; tries-per-green 1.00; dashboard regenerated → Repositories/board.html.
Stop condition met: node --test fully green, 4 screenshots judged, board.html regenerated. No scope added.

## Verdicts
(fill as judged)
