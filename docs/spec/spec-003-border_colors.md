# Border Colors

ui.css paints borders through solved contrast targets and mode-paired paint
channels. This spec documents the current model, the inconsistencies found by
the 2026-09 border audit (specimen page, light and dark), and the normative
intensity ladder that border work must follow going forward.

## Current Model

Border color flows through four layers:

1. **Solved targets** (`src/css/tokens.js`): contrast ratios solved against the
   ink/paper poles produce channel opacities.

   | Target | Ratio | Feeds |
   | --- | --- | --- |
   | `decorative` | 2.06 | structural `--border-color-*` |
   | `interactive` | 6.34 | control `--control-border-*` |
   | `outline` | 1.68 | `--outline-color-*` |
   | `controlOutline` | 1.14 | `--control-outline-*` |

2. **Mode channels** (`src/css/colors.js` `modechannels`): `.light`/`.dark`
   rules re-declare the `__border_color_base/tint`, `__control_border_*`, and
   `__outline_color_*` channels so every consumer re-substitutes locally.
   Nested mode containers keep working.

3. **Whole-channel vars**: `--border-color`, `--control-border-color`, and the
   outline equivalents publish the fully mixed color. These are mode-aware.

4. **Consumers**: `.bd`/`.bds`/`.lined`/`.bdc` utilities, `control.border()`
   and `fieldBorder*()` helpers in `src/css/controls.js`, and the module-level
   `bd` in `src/css/components.js`.

## Audit Findings

Collected from `examples/specimen.html` (1927 elements) in both modes by
reading computed border/outline/box-shadow paints and clustering them.

### F1 — One role, many values

At least six distinct neutral grays serve the "border" role in each mode, with
no named relationship between them (light mode values; alpha in parens):

| Value | Producer | Role |
| --- | --- | --- |
| `#b0b4bb` (0.35) | structural `--border-color` | containers, separators |
| `#565f6c` (0.749) | `--control-border-*` | controls, fields |
| `#d5d5d5` (1.0) | raw `--color-neutral` | selector dots, `.neutral.tinted` fields |
| `#f0f0f0` (0.35) | `.bd.bd-neutral` (palette neutral @ solved α) | utility borders |
| `#333e4e` (1.0) | `button.outline.neutral` (blend 0.3 toward ink) | neutral outline button |
| `#afb3ba` (0.484) | default control outline (30/70 pre-blend) | button default outline |
| `#b7bbc0` (0.484) | control outline (neutral-based) | focus ring |

The same spread exists in dark mode with the light/dark roles swapped — except
where consumers freeze (F2) or bypass pairing (F3).

### F2 — Transition artifacts masquerading as freezes (audit methodology note)

The first audit pass snapped computed styles immediately after flipping the
mode. Controls transition `border-color` over 140ms, so those snapshots
captured *mid-transition* light values (e.g. `ink @ 0.749` on selects) and
reported them as frozen. Settled-state probes show every chrome border pairs
correctly in dark mode. No freeze exists. Two real residues:

- Mode flips sweep every control border through 140ms — visible but benign;
  the audit must settle ≥ 200ms after a mode flip before measuring.
- Recipes that blend toward a literal pole (see F3) blend the *wrong way* in
  dark: `control.border(0.3, 1.0, vars.color.ink)` pulls a dark-mode neutral
  edge *toward ink* (e.g. `button.outline.neutral` settles at cr ≈ 1.3
  against the ink page). The pole must be the mode-paired text role, or the
  recipe must not blend at all.

### F3 — Semantic softness is per-component folklore

Full-opacity semantic edges pair correctly in dark (`--color-{semantic}` is
re-declared with solved dark pairs). What drifts is the *softness* applied on
top — four conventions with no shared token:

| Component | Recipe | Alpha |
| --- | --- | --- |
| `button.outline.{semantic}` | full semantic color | 1.0 |
| `.card.{semantic}` edge | `__border_color_base` + opacity | 0.65 |
| `.pill.outline` / `.badge.outline` | `color-mix(accent, transparent 60%)` | 0.4 |
| `.status` edge | accent blended toward paper | 0.5 blend |

The alpha-faded variants dip under the 3:1 non-text floor in dark mode
(pill edges measure cr 1.1–1.7). They are decorative edges and are exempt
from the floor, but the exemption must be explicit, not accidental.

### F4 — Focus and outline intensities are sub-perceptual

The `outline` (1.68) and `controlOutline` (1.14) targets are legacy-frozen and
sit below the WCAG 1.4.11 non-text floor. Measured: focus outlines land at
cr 1.0–1.68 (light) and 1.0–1.17 (dark) — effectively invisible in both modes.

### F5 — `.bd-{neutral}` diverges from the structural hairline

`.bd.bd-neutral` resolves through the palette neutral (`#f0f0f0` light,
`#cbced2` dark, cr 1.44 in dark) instead of the structural channel
(`#b0b4bb` light, `#fdfdfe` dark, cr 2.98 in dark). Same visual role, two
values, depending on whether the author reached for `.bd` or `.bd-neutral`.

### F6 — Surface masks assume the wrong backdrop

The active tab underline masks the container line with
`border-bottom-color: var(--color-surface)`. In the default theme
`--color-surface` equals `--color-page`, so this works; it breaks only when
tabs sit on a backdrop that is neither (a themed card). The mask should
reference the backdrop it hides against, or expose an override hook.

## Normative Model — The Intensity Ladder

Border intensities are a closed set. New work must pick a rung; inventing a
new blend/opacity combination requires adding a rung here first.

| Rung | Token | Recipe | Target | Use for |
| --- | --- | --- | --- | --- |
| `hairline` | `--border-color` | solved structural channel | 2.06 | containers, separators, dividers, table lines |
| `chrome` | `--control-border-color` | solved control channel | 6.34 | idle control and field borders |
| `strong` | `--control-border-color-strong` | solved one-step-up channel | ≥ 7.5 | hover, checked, selected, on-state edges |
| `focus` | `--focus-ring-color` | solved ring channel | ≥ 3.0 | focus-visible rings, focus outlines |
| `semantic` | `--color-{semantic}` | full-opacity semantic color, alpha-faded by one shared softness token | 3:1 vs backdrop, both modes | identity edges: `.outline` variants, badges, status |
| `on-fill` | `contrast-color(fill)` | dynamic contrast against the fill | AA against fill | reserved for edges that must contrast a filled surface; current call sites use `hairline` separators instead |

Usage rules:

- `hairline` is the default for anything that is not a control or a ring.
- `chrome` is the default for anything interactive at rest.
- `strong` replaces the ad-hoc `0.95/1.0`, `0.9/1.0`, `0.85/1.0` recipes.
- `focus` replaces both legacy outline targets for rings; the old
  `outline`/`controlOutline` targets remain only for decorative outlines, if
  used at all.
- `semantic` edges always resolve through `--color-{semantic}` (never a raw
  palette literal), so dark lifts apply uniformly.
- `on-fill` edges never hardcode a pole; they derive from the fill.

## Rules

1. **One role, one value per mode.** Two elements sharing a border role in the
   same mode must resolve to the same painted color. The audit clusters are
   the regression test.
2. **Compose from mode-paired channels only.** Channel parts
   (`--border-color-base/tint`) are re-declared per mode, so compositions over
   them pair automatically. What breaks pairing is pinning a *literal pole* —
   `vars.color.ink` / `vars.color.paper` — into a recipe. Use
   `vars.color.surface_text` / the channel tint instead.
3. **Never blend a semantic edge toward a physical pole.** A blend toward
   `ink` deepens an edge in dark mode where it should hold or lift. Blend
   toward `vars.color.surface_text`, or use the solved semantic pair and no
   blend at all.
4. **Colored edges fade with alpha, never mix toward the poles in oklch.**
   Hue interpolates by shortest arc (~260° for both poles): amber swings
   through pink, red through magenta. This is already the rule for pills and
   must hold everywhere (see the note in `components.js`).
5. **Semantic dark pairs are solved, not hand-picked.** Every semantic color
   used in an edge ships a `liftFor(color, INK, 3.0, PAPER)` dark pair in
   `tokens.js`; a build failure beats an unsolved edge. Alpha-faded decorative
   edges (pills, badges) are exempt from the floor, but only by explicit
   documentation in this spec.
6. **Masks reference the backdrop they hide against**, typically
   `--color-page` or the nearest painted ancestor token — not
   `--color-surface` by assumption.
7. **`currentColor` borders are allowed** where the edge is meant to follow
   text (e.g. `text.js` underline hooks); they are not part of the ladder.

## Migration Map

Current call sites and their target rung (order reflects the refactor
sequence):

| Site | Today | Target |
| --- | --- | --- |
| `colors.js` `.bd`/`.bds`/`.lined`/`.bdc`/`.bd-{side}` | structural var | `hairline` (no change) |
| `colors.js` `.reset-bd` | hardcoded 0.35 | `hairline` token |
| `layout.js` separators | `vars.border.color` | `hairline` (no change) |
| `components.js` module `bd` (card/panel/alert/toast) | channel-parts mix | `hairline` (pairs; no change) |
| `controls.js:220` base control focus outline | `control.outline()` @ 1.14 | `focus` |
| `controls.js:218` base control border | `control.border()` | `chrome` (no change) |
| `controls.js` field chrome | `fieldBorder*()` chain | `chrome` (no change) |
| `controls.js` checkbox/radio idle `0.9/1.0/ink` | ink-pole blend | `chrome` |
| `controls.js` checked states `0.95/1.0/ink` | ink-pole blend | `strong` |
| `controls.js` switch outline track `1.0/1.0` | full base | `chrome` |
| `controls.js` knob borders `0.55/0.55/ink`, `0.5/0.4/ink` | ink-pole blend | `chrome` / `strong` |
| `controls.js` range thumb rings `0.9/1.0/ink` | ink-pole blend | `chrome` |
| `controls.js` range focus outer ring `control.outline(0.8, 0.5)` | legacy ring | `focus` |
| `controls.js` option separators `0.55/0.9/surface` | ad-hoc | `hairline` |
| `controls.js` colored option borders `0.9/1.0/paper` | paper-pole blend | `hairline` |
| `controls.js` `outline.neutral` `0.3/1.0/ink` | ink-pole blend (cr ≈ 1.3 in dark) | `semantic` (neutral pair, no blend) |
| `controls.js` active tab mask | `var(--color-surface)` | backdrop token (rule 6) |
| `components.js` card semantic edge `0.65` | per-component alpha | documented decorative exemption |
| `components.js` pill/badge outline `0.4` | per-component alpha | documented decorative exemption |
| `components.js` status edge `0.5 blend` | blend recipe | documented decorative exemption |
| `components.js` alert outline raw color | `vars.color[{semantic}]` | `semantic` (pairs; no change) |
| `tokens.js` `outline`/`controlOutline` targets | 1.68 / 1.14 | retained for decorative outlines only; rings use `focus` |

## Token Work Required

In `tokens.js`:

- Add `strong: 7.5` and `focus: 3.0` to `TARGETS`; solve their opacities.
- Solve dark pairs (`liftFor(..., semanticDark, PAPER)`) for every semantic
  color used in edges, not only `primary`/`accent`.
- Add `border.color.strong.opacity` / `border.color.focus.opacity` leaves.
- Re-point `control.outline` at the focus rung: base `surface_text`,
  blend `1.0`, opacity the solved focus value. The control outline channel is
  the focus-ring delivery path, so `.ol-*` utilities keep reaching it; the
  accent-tracking default is retired.

In `colors.js`:

- Publish `--border-color-strong` and `--focus-ring-color` on the root.
- Re-declare semantic pairs and focus-ring recipes at each mode boundary.
  Custom-property aliases substitute at their declaration site; inheriting a
  root-resolved recipe does not recompute it against a nested mode's poles.
- Re-declare `--control-outline-base` and `--control-outline-tint` in the mode
  channels so nested controls receive the local focus rung.

In `controls.js`:

- Field chrome must not pin `--control-outline-*`; the focus rung flows from
  the nearest mode boundary or the root token.

Notes:

- `.reset-bd` keeps the literal `0.35` in parity with the token; referencing
  `var(--border-color-opacity)` there would self-reference the channel and
  cycle.
- The `.ol-*` / `.bd-*` utility contracts are load-bearing: utilities set the
  `__control_outline_*` / `__control_border_*` channels and must keep winning
  over rung defaults (asserted in `tests/browser/color-model.spec.js`).

## Verification

After any change to this model:

1. `make dist/ui.css` and reload the specimen.
2. Re-run the border inventory in both modes, settling ≥ 200ms after each
   mode flip (controls transition border-color over 140ms; earlier snapshots
   caught mid-transition values and produced false freezes).
3. Passing means:
   - neutral border clusters collapse to the ladder rungs actually used
     (currently `hairline`, `chrome`, plus rings);
   - no painted border has cr < 2.0 against its backdrop unless it is a
     `hairline` on a matching fill, an intentionally transparent edge, or a
     documented decorative exemption;
   - focus rings measure ≥ 3.0 in both modes;
   - every semantic edge in dark mode uses the solved dark pair.
4. `make check` and the border invariant tests under `tests/`.

## Softness

The hairline rung carries a softness dial. Chrome, `strong`, and `focus`
never consume it — their floors are solver-owned.

Tokens:

- `--border-softness` (default `1`): the global dial. Multiplies the
  hairline opacity; values below 1 soften, values above 1 clamp at full
  opacity. Themeable at `:root`, settable per element.
- `--border-container-softness` (default `0.75`): the shipped softer default
  for the container family — cards, panels, attachments, and list separators
  (multi/vertical select options). Set it to `1` to restore full hairline
  strength.

Mechanism: every structural composition multiplies the solved opacity by
`min(var(--border-softness, 1), var(--border-softness-cap, 1))`, clamped at
`1` so `color-mix` weights stay valid. The cap is declared by the container
components themselves (`--border-softness-cap: var(--border-container-softness, 0.75)`),
so:

- the global dial always reaches containers (min takes the softer of dial
  and cap);
- an element-level dial on a container wins whenever it is softer than the
  cap;
- nested `.bd` separators inside a soft container inherit the cap — soft
  container, soft inner edges.

Utilities: `.bd-soft` (0.7) and `.bd-softer` (0.45) set the dial per element,
following the named-step style of `.dim`/`.dimmer`.

Reach table:

| Consumer | Global dial | Element dial | Container cap |
| --- | --- | --- | --- |
| `.bd`, `.bds`, `.bd-{side}`, `.bdc`, `.lined` | yes | yes | no |
| cards, panels, attachments (incl. semantic variants) | yes | yes | yes |
| multi/vertical select option separators | yes | yes | yes |
| `.selector` label separators, `layout.js` separators | yes | no | no |
| `chrome` / `strong` / `focus` rungs | no | no | no |

## Post-Refactor State (2026-09)

After the first migration pass, both modes cluster identically — the same
counts at the same alphas, with paired light/dark values:

| Rung | Light | Dark | n (sides) |
| --- | --- | --- | --- |
| `hairline` | `#b0b4bb` @ 0.35 | `#fdfdfe` @ 0.35 | 802 |
| `hairline` (container family, × 0.75 softness) | α 0.2625 | α 0.2625 | cards, panels, attachments, list separators |
| `chrome` | `#565f6c` @ 0.749 | `#fafbfd` @ 0.749 | 319 |
| `strong` | `#4a5361` @ 0.802 | `#fdfafb` @ 0.802 | 128 |
| `focus` | pole @ 0.498, cr ≥ 3.0 | pole @ 0.498, cr ≥ 3.0 | rings |

Semantic edges use the paired semantic colors (full opacity); decorative
alpha-faded edges (pills 0.4, badges, card variants 0.65) remain documented
exemptions. Known residual divergence: `.bd-neutral` resolves through the
palette (cr 1.44 in dark) rather than the structural channel — a utility-level
choice, kept until the utility contract is revisited.
