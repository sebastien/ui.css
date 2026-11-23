# Tokens Module (`tokens.js`)

## Core design variables and CSS custom properties

The `tokens.js` module defines the foundational design system variables, including typography scales, spacing, sizing, and semantic color roles.

### CSS Custom Properties (Configuration Tokens):

These properties can be overridden to theme the application.

#### Typography
- `--font-mono`: Monospace font family.
- `--font-sans`: Sans-serif font family.
- `--font-serif`: Serif font family.
- `--font-cursive`: Cursive font family.
- `--font-base`: Base font size in pixels (default: 16).
- `--font-size`: Calculated base font size.
- `--font-line`: Base line height.
- `--font-text-family`, `--font-heading-family`, `--font-display-family`, `--font-script-family`, `--font-code-family`: Font family configuration.
- `--font-controls-family`, `--font-controls-size`, `--font-controls-line`, `--font-controls-weight`: Form controls configuration. Controls run one step below body text (`0.875em`: 14px on a 16px page).

#### Colors
- `--color-white`, `--color-black`: Basic color constants.
- `--color-ink`, `--color-paper`: Text and background poles.
- `--color-page`, `--color-text`, `--color-surface`, `--color-surface-text`: Mode-aware roles that swap under `.light` / `.dark`. `:root` paints the page background.
- `--color-raised` (`--color-raised-{light,dark}`): the surface one step above the page — white in light mode, ink lifted 5% toward paper in dark mode. Cards, panels, fields and tag inputs use it; cards also re-point `--color-surface` to it so their content resolves against the card.
- `--text-muted-mix`, `--text-subtle-mix`: solved oklch weights of the text pole toward the surface for `.tx-muted` (≥ 4.5:1) and `.tx-subtle` (≥ 3:1) in both modes. Set `--color-text-muted` / `--color-text-subtle` to pin explicit colors.
- `--color-neutral`, `--color-primary`, `--color-secondary`, `--color-tertiary`: Semantic color baselines.
- `--color-success`, `--color-info`, `--color-warning`, `--color-danger`, `--color-error`: Status color baselines.
- Default palette: primary blue-600 (`#2563eb`), secondary violet-600 (`#7c3aed`), tertiary teal-700, success green-700, info sky-700, warning amber-500 (dark label) and error red-600. Each solid fill takes a readable `contrast-color()` label (white except on amber); dark mode lifts each role toward paper only as far as the 3:1 non-text floor needs.
- `--color-{role}-text` (`-light` / `-dark` pairs): each role as foreground on the page, solved to ≥ 4.6:1 in both modes by shading toward the text pole in srgb (hue-preserving). Outline and ghost buttons (through `--control-text`), `.tx-{role}`, and active tabs use it; the fill color stays for fills, borders and checked controls.
- `--color-link`: Mode-paired link text (AA against the page in both modes); links and the focus ring are blue.
- `--color-focus`: Focus ring color for raw outlines (defaults to `--color-neutral`).

Mode roles have independent `--color-{role}-{light,dark}` inputs for `neutral`,
`link`, `primary`, `accent`, `secondary`, `tertiary`, `success`, `info`, `warning`,
and `error`. Defaults include dark counterparts solved at build time by
`src/js/contrast.js`. Override the paired inputs when theming across nested modes;
the `.light` / `.dark` rules repoint the singular roles at the matching pair and
re-derive the paint channels. `danger` remains an alias of the current `error`.
Custom inputs must be contrast-checked separately; the solver does not run in the
browser (see `docs/colors.md`).

#### Property Specific Colors (Base, Tint, Blend, Opacity)
Each of these properties supports `base`, `tint`, `blend`, and `opacity` tokens (e.g., `--background-color-base`, `--background-color-blend`). The computed mix is exposed as `--{property}-color`.
- `background`: General background color.
- `text`: General text color.
- `border`: Border color and style (`--border-width`, `--border-style`).
- `outline`: Outline color (`--outline-color-{base,tint,blend,opacity}`).

#### Dials
Three root dials drive most of the visual character; the `.ui-*` variants (see `docs/variants.md`) are presets of these values.
- `--density` (default `1`): multiplies the pad, margin and gap scales (through `--scaling-{pad,margin,gap}`).
- `--radius` (default `0.375rem`): the base radius. `--radius-small` (`× 0.67`: checkboxes, tooltips, inline code) and `--radius-large` (`+ 0.25rem`: cards, alerts, dialogs) derive from it; controls, fields, actions and selectors use `--radius` itself.
- `--elevation-0` through `--elevation-5`: soft vertical shadows (black at low alpha, readable in both modes). `--control-shadow` (fields and outline buttons) and `--card-shadow` default to `--elevation-1`.

Custom properties resolve where they are declared, so changing a dial on a subtree must re-declare what derives from it. The variants do this for you through `derivedTokens()` in `tokens.js`.

#### Spacing & Sizing
- `--pad-0` through `--pad-8`, `--margin-0` through `--margin-8`: on the 4px grid — steps 1–6 are `N × 4px`, then 32 and 40px.
- `--gap-0` through `--gap-10`: same grid in `em` (16px base), continuing 32, 40, 48, 64.
- `--size-0` through `--size-10`: Dimensional sizing scale.
- `--scaling-pad`, `--scaling-margin`, `--scaling-gap`: Scaling factors (default `var(--density)`).
- `--block-width`: Default block element width.

#### Radius & Elevation
- `--border-radius-0` through `--border-radius-6`: Border radius scale.
- `--shadow-x`, `--shadow-y`, `--shadow-spread`, `--shadow-color-{base,tint,blend,opacity}`, `--shadow-color`: The directional shadow used by `.sh-offset` (the `.sh-N` rungs use `--elevation-N`).

#### Layout & Limits
- `--limit-text`: Maximum width for text blocks (default: 80ch).
- `--limit-content`, `--limit-page`: Maximum width for content containers.
- `--limit-block-0` through `--limit-block-2`: Responsive block width limits.

#### Page & Headings
- `--page-base`: Base page font size for rem calculations.
- `--heading-min`, `--heading-max`: Font size bounds for responsive headings.
- `--heading-size-0` through `--heading-size-6`: Heading size scale (percentage-based) for `.t` prose.
- `--heading-scale-h1` through `--heading-scale-h6`: bare-element heading sizes (`1.75em`, `1.25em`, `1.0625em`, `1em`, `0.875em`, `0.8125em`), with `--heading-weight` (600), `--heading-leading` (1.25) and `--heading-tracking` (`-0.011em`).

#### Component Specific (Button, Input, etc.)
Controls use shared `--control-*` and per-kind `--field-*`/`--action-*` namespaces, with component-specific namespaces for `checkbox`, `radio`, `toggle`, `range`, `select`, and `selector`:
- `--control-height` (default 36px at the 14px control size) and `--control-height-compact` (32px): buttons, text inputs, selects, file inputs, tag inputs and `.input` composites share this height, so rows line up whether or not the control has a border. Add `.icon`/`.blank` to opt out.
- `--control-checked` (default `--color-accent`): the fill of checked checkboxes, radios and switches. Semantic classes re-point it; `.neutral` restores the quiet grey look.
- `--control-shadow`, `--field-shadow`, `--action-shadow`: resting lift on fields and outline buttons.
- `--control-font-*`, `--control-padding`, `--control-padding-{compact,tight}`, `--control-gap`,
  `--control-border-radius`.
- `--control-color-*`, `--control-background-*`, `--control-border-*`, `--control-outline-*`: Each color channel supports `base`, `tint`, `blend`, and `opacity`. `--border-color-*` is decorative chrome; `--control-border-*` is interactive (solved to the 3:1 non-text floor over the page and the dark raised surface). `--control-outline-*` is the focus ring: the mode-paired link color at the alpha that clears 3:1. `--control-background-*` is scoped to painted controls (not a root token).
- `--field-font-size`, `--field-padding`, `--field-padding-{compact,tight}`, `--field-border-radius`, `--field-border-{base,tint,blend,opacity}`,
  `--action-font-size`, `--action-border-width`, `--action-border-radius`,
  `--action-outline-width`: Per-kind overrides that fall back to shared control tokens.
  Field padding is field-specific: fields do not read `--control-padding-compact` / `--control-padding-tight`.
- `--field-border-{base,tint,blend,opacity}` are override hooks (declare-only-when-set); the shared channels are `--border-color-{base,tint,blend,opacity}`.
- `--border-color-{base,tint,blend,opacity}` and `--outline-color-{base,tint,blend,opacity}`: channels published by the `.bd-*` / `.ol-*` utility modifiers. Controls and fields read them
  ahead of the `--control-*` tokens, so a modifier class reaches interactive chrome without the
  `.bd` / `.ol` apply class. Precedence for fields is `--field-border-*` → `--border-color-*` → `--control-border-*`.
- Component namespaces provide sizing and geometry tokens such as `--checkbox-size`, `--radio-dot-size`, `--toggle-width`, `--range-track-height`, `--badge-size`, and `--tab-padding` / `--tab-padding-compact`.
- `--toggle-track` / `--toggle-track-hover`: the switch off-track. One opaque ink→paper mix for both modes, solved at build time inside the window where it keeps 3:1 against the paper knob, the light page and the dark raised surface; the track sits mid-window and hover takes the window's dark edge. Override both together and check the knob and surfaces yourself.
- `--card-color-base` / `--card-color-tint`: override hooks only (no root value), so a card falls back to the per-element `--color-neutral` / `--color-surface` and follows nested `.light` / `.dark` containers.
- `--pill-gap`: override hook for the space between a pill's icon or dot and its label; the default is 4px at the 12px pill size, independent of the surrounding layout gap.
- `--micro-*`: the micro tier (`docs/micro.md`). `--micro-font-size` (`max(0.625em, 0.625rem)`: 10px, never less) and `--micro-height` (`calc(16em / 10)`: a 16px row, 24px on coarse pointers); `--micro-padding` inside a control and `--micro-gap` between a bar's items; `--micro-radius` (`--radius / 2`, re-declared by the variants); `--micro-wash` / `--micro-wash-on` (18% / 28% of the current color: hover, on); `--micro-muted`, the alpha of the current color for secondary text, solved at build time to 4.6:1 on the page, raised surfaces and quiet chips in both modes; `--micro-value-width` (4ch) and `--micro-range-width` (6em). `--micro-halo` is an override hook (no root value) for the ring around a bar, which defaults to the per-element surface color.

### Scale indices:

Gap and size use an 11-step scale. Padding and margin use a 9-step scale on the 4px grid:

| Step | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| `p-*`, `m-*` | 0 | 4 | 8 | 12 | 16 | 20 | 24 | 32 | 40 | | |
| `g-*` | 0 | 4 | 8 | 12 | 16 | 20 | 24 | 32 | 40 | 48 | 64 |

Values are px at `--density: 1` (padding and margin in `rem`, gaps in `em` of a 16px context).
