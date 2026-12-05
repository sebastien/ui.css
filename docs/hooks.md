# Override Hooks

Override hooks are CSS custom properties that ui.css **reads but does not
declare**. They exist so a theme, application, or wrapper element can adjust a
specific value without a `tokens.js` entry or a rebuild.

A hook appears in the emitted CSS only as `var(--hook, <fallback>)`. Declaring
it anywhere in the cascade takes precedence over the fallback:

```css
body[data-theme="material"] {
	--field-padding: 0.5em 0;
	--pill-gap: 0.5em;
}
```

Hooks are organized by component namespace. Every name below is stable API; if
you rely on one, declare it rather than depending on the fallback.

## Palette

- `--color-{name}` — palette families. `tokens.js` ships defaults for the full
  `COLORS` list; a theme may override any of them (see `spec-001-colors.md`).
- `--background-color-{role}` — optional extra-light background for a semantic
  role, preferred by filled controls before the solid role color. The neutral
  role is mode-paired (`--background-color-neutral-light` /
  `--background-color-neutral-dark`) and repointed by the `.light` / `.dark`
  rules; the other roles are hooks.

## Component hooks

### Actions (`button`, `.button`)
- `--action-color` — label. Unset, `--text-color` then `contrast-color()`.
- `--action-hover-tint`, `--action-hover-blend`, `--action-hover-background`
- `--action-active-tint`, `--action-active-blend`, `--action-active-background`
- `--action-disabled-opacity` — solid disabled fill. Unset, falls back to `--control-disabled-opacity`. Does not affect `.ghost` or choice controls.
- `--action-padding-expanded`
- `--action-font-weight`, `--action-font-weight-{compact,tight,expanded}`
- `--action-font-size-{tight,expanded}`

`--action-hover-background` and `--action-active-background`, when set, replace the blend. Unset, the tint/blend hooks apply.

### Disabled paint
Read by non-ghost buttons and text fields. Unset, the rule restates the control's own fill.

- `--control-disabled-background`
- `--control-disabled-color`
- `--control-disabled-border` — also the disabled outline color on buttons
- `--control-disabled-outline-width` — button outline width. Unset, `0px`
- `--field-disabled-opacity` — text fields only. Unset, `--control-disabled-opacity`

`.ghost:disabled` keeps `--control-disabled-opacity` and a transparent fill.

### Fields (`input`, `textarea`, `select`)
- `--field-border-{base,tint,blend,opacity}`
- `--field-hover-border`, `--field-hover-background`
- `--field-focus-border`, `--field-focus-background` — also `:focus-within` on composites
- `--field-success-border`, `--field-warning-border`, `--field-error-border` — `.complete` reads success, `.danger` reads error. Unset, the border and ring fall back to the semantic success/warning/error color. These win over hover and focus, and also tint the state icons (`svg`, `ui-icon`) inside the field; unset, icons stay on `currentColor`.
- `--field-placeholder-color`, `--field-placeholder-opacity` — unset reverts to the UA placeholder. Set opacity to `1` when pinning a color.
- `--field-focus-ring-width`, `--field-focus-ring-opacity` — the focus ring. Unset, a 3px ring of the field border at 30%.
- `--field-focus-ring-color`, `--field-focus-ring-offset` — a ring in its own color and set apart from the field (unset, `0px`), as on actions. Fields, `.tags` and `.composer` read all four.
- `--field-font-weight`
- `--field-font-line`, `--field-font-line-compact`
- `--field-font-size-compact`
- `--field-slot-color`
- `--field-unit-background`

### Alerts (`.alert`)
- `--alert-bg`, `--alert-text` — the wash and the text of a filled alert, plain or semantic. Unset, a faint wash of the semantic color and its hue pulled toward the text pole. `.ghost` / `.outline` alerts keep their own paint.

### Status
- `--status-color-{base,tint}`
- `--status-border-size`, `--status-border-radius`, `--status-padding`

### Dividers
- `--divider-width`, `--divider-hit-width`
- `--divider-handle-width`, `--divider-handle-height`, `--divider-handle-radius`

### Sections (`details.section`)
- `--section-border-radius`, `--section-margin`
- `--section-summary-padding`, `--section-body-padding`
- `--section-summary-gap`, `--section-marker-size`, `--section-marker-stroke`

### Pills, badges, counters (`.pill`, `.badge`, `.count`)
- `--pill-gap`, `--pill-bg`, `--pill-text`, `--pill-dot-color`
- `--badge-size` (diameter of the circular `.count` chip)

### Tabs (`.tabs`)
- `--tab-padding`, `--tab-padding-compact` (density channel read by each tab)

### Popovers (`.popover`, `menu`)
- `--popover-anchor`, `--popover-area`, `--popover-fallbacks`
- `--popover-shadow` — the lift of an open popover. Unset, a soft near-black shadow.

### Tooltips (`.tooltip`, `[data-tooltip]`)
- `--tooltip-color` — label. Unset, `--color-ink` sticks where `contrast-color()` is unsupported and `contrast-color(--accent)` wins where it is.
- Geometry hooks (`--tooltip-font-size(-small/-large)`, `--tooltip-padding(-compact)`, `--tooltip-radius`, `--tooltip-max-width`, `--tooltip-arrow`, `--tooltip-gap`) are documented in `docs/components.md`.

### Misc components
- `--checkbox-size-small`
- `--checkbox-checked-background`, `--checkbox-checked-border`, `--checkbox-mark`
- `--checkbox-indeterminate-background`, `--checkbox-indeterminate-border`, `--checkbox-indeterminate-mark` — mark falls back to `--checkbox-mark`. Unset, checked and indeterminate share the accent blend.
- `--toggle-knob-border-width`
- `--selectable-bg`
- `--range-progress` (set by the application on `input[type=range]`)
- `--item-min`, `--item-max` (`.grid-items`)

### Utilities
- `--striped-background` (`.striped` alternating row wash)

### Selection
- `--selected-bg`, `--selected-text` — a theme's one paint for what is chosen. Read by the pressed `.selector.toggle` segment, a plain (non-semantic) current ghost (`.ghost[aria-current]`), a pressed outline toggle (`.outline[aria-pressed=true]`) and a current menu item (`[aria-current]` in a `.menu` or popover menu); the selected `.tabs.group` tab and a current row (`a.item`, `tr` with `aria-current`) read `--selected-bg` alone, their text staying their own. Unset, each keeps its own paint: the raised segment, the neutral wash, the outline's pressed wash, the menu highlight, the accent tab, a row wash a step deeper than hover.

### Chips (`.tag`)
- `--tag-bg` — the wash of a plain chip. Unset, the neutral at 30% over the surface; semantic chips keep their own.

### Typography weights
- `--font-weight-{regular,medium,bold,bolder,boldest}`

### Motion / structure
- `--motion-origin` (whole-value `transform-origin` override for `.origin-*` and popover animations), `--motion-origin-x` / `--motion-origin-y` (per-axis; set by `.origin-*` and read by `.open-rotate` and the disclosure markers), `--motion-rotation`, `--motion-stagger-index`
- `--accordion-marker-size`, `--accordion-marker-font-size` (accordion chevron box and glyph size)
- `--depth`, `--dx`, `--dy`
- `--meter-color` — the value of a `progress` or `meter`: any `background`, a gradient included
- `--progress-track` — the track under it. Unset, the neutral 30% over the surface.
- `--file-background`
- `--details-open-show-display`, `--details-open-hide-display`, `--details-open-rotate`

## Root channel defaults

The four paint channels are declared at the root and are *not* hooks:

- `--{background,text,border,outline}-color-{base,tint,blend,opacity}`
- computed: `--{background,text,border,outline}-color`
- shadow channel: `--shadow-color-{base,tint,blend,opacity}`, computed `--shadow-color`

`--accent` is the inheritable component identity (see
`spec-002-component_model.md`); `--color-accent` is the global semantic alias.
They are intentionally distinct.
