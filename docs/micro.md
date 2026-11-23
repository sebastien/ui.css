# Micro Module (`micro.js`)

## The smallest control tier

`.micro` sets controls at 10px type on a 16px row, for dense interfaces used
with a precise pointer: editor and canvas overlays, inspectors, timelines, data
grids, devtools-style panels. It is the step below `.compact` (32px) and
`.tight` (padding only), but it changes more than size: micro controls carry no
chrome of their own.

- **One class, two uses.** Put `.micro` on a control (`input.micro`), or on any
  container whose controls should all take the tier: a bar, a table, a panel, a
  popover. On a container it only sets the type (no layout, no background).
- **No chrome.** Micro controls drop the border, raised fill and lift. They take
  the color of what they sit on, and show their states as washes of it: hover
  (`--micro-wash`, 18%), on (`--micro-wash-on`, 28%: pressed, open, checked,
  selected, editing, dragged). The same control reads on the page, in a panel
  or on a solid bar, in both modes.
- **Existing vocabulary.** Semantic classes on micro buttons and menu items keep
  the solved label of their role (`--control-text`); `.hover`, `.focus` and
  `.active` force states as on every control; `.small` and `.large` scale the
  tier (`0.625em` of its context, never below 10px).

The module is its own cascade layer, right after `components`: it outranks
control and component chrome without specificity tricks, and the utility layers
(`p-*`, `g-*`, `bg-*`, `tx-*`) still outrank it.

## The set

| Control | Markup | Notes |
|---|---|---|
| Button, icon button | `button`, `button.icon` | On: `[aria-pressed=true]`, `[aria-expanded=true]`, `[aria-checked=true]`, `.selected`, `.active`. An action stays on while the popover it opens (`popovertarget`) is open. |
| Segmented choice | `.selector.toggle` | A faint track; the pressed segment takes the on wash. |
| Number field | `input[type=number]` | No steppers (typed, dragged or stepped with the arrow keys), tabular digits, end-aligned, weight 600, a slot at least `--micro-value-width` (4ch) wide that grows with longer values where `field-sizing` is supported. |
| Text field | `input` | Same slot; the on wash while editing. |
| Read-only value | `output` | Tabular, end-aligned, weight 600. |
| Drag to change | `.scrub` on a field | Affordance only: `ew-resize` cursor (a text cursor once focused) and `touch-action: pan-y`. The gesture is script, such as select.js's `scrub()`, which adds `.active` while dragging. |
| Slider | `input[type=range]` | A track filled up to the value with a hairline handle, `--micro-range-width` (6em) wide. Native drag, click and arrow keys. |
| Dropdown | `select` | Chromeless; where `appearance: base-select` is supported its picker is a micro menu. |
| Menu | `menu[popover]`, `.menu` | Micro rows; checked rows take the on wash and weight 600 instead of a check slot. |
| Checkbox, radio, switch | native | Already em-sized: they follow the tier. |
| Secondary text | `small` | The tier's size, at `--micro-muted` alpha of the current color. |
| Separator | `hr` | A hairline across a menu or panel; upright between the items of a bar (or with `aria-orientation="vertical"`). |
| Link | `a` | The current color, underlined on hover. |
| Tooltip | `data-tooltip` | The bubble is reset to 12px so it stays readable. |

`.widest` (a layout utility) keeps a label as wide as its widest option, so
switching which one shows never moves what follows:

```html
<button class="micro" aria-pressed="false">
  <span class="widest"><span>Play</span><span aria-hidden="true">Pause</span></span>
</button>
```

## Bars

A `.pill.micro` groups micro controls on a surface. Every pill variant applies:
plain (a quiet chip), semantic (tinted), `.solid` (the accent fill with a
`contrast-color()` label) and `.outline`. The bar takes the tier's corners
(`--micro-radius`) and a 1px halo in the surface color (`--micro-halo`) that
keeps it legible when it floats over content of its own color.

Menus and pickers inside a bar take its colors: the bar publishes its fill as
`--micro-surface`. On solid and tinted fills there is no room to dim text at AA
(white on red-600 is 4.8:1), so `small` keeps the full label color there and
values read apart by weight.

```html
<div class="pill solid primary micro" role="group" aria-label="View">
  <small>Zoom</small>
  <input class="scrub" type="number" value="100" min="10" max="800" step="10" aria-label="Zoom">
  <small>%</small>
  <hr>
  <button type="button" popovertarget="fit" aria-haspopup="menu">Fit</button>
  <menu class="popover" popover id="fit" role="menu" aria-label="Fit">
    <button type="button" role="menuitemradio" aria-checked="true">Width</button>
    <button type="button" role="menuitemradio" aria-checked="false">Page</button>
  </menu>
  <input type="range" value="80" aria-label="Opacity">
</div>
```

The menu is a native popover: it opens, closes on Escape or an outside click,
and anchors to its trigger (flipping near edges) with no script. Placing a bar
over content (next to a selection, in a corner of a canvas) is the
application's.

## Accessibility

- **Focus:** micro controls show a 1px ring in the current color, inside the
  edge, on `:focus-visible` (or `.focus`).
- **Contrast:** `--micro-muted` is solved at build time: the smallest alpha of
  the current color that keeps secondary text at 4.6:1 on the page, raised
  surfaces and quiet chips, in both modes. Labels on solid bars come from
  `contrast-color()`.
- **Target size:** a 16px row is below the 24px minimum of WCAG 2.2 (2.5.8).
  Use the tier where the same settings also exist at full size (an inspector,
  a dialog), and keep it for pointer-precise interfaces. On coarse pointers
  (`@media (pointer: coarse)`) the row grows to 24px.
- Name every field (`aria-label`): a leading letter in a `small` is not a label.

## Tokens

| Token | Default | |
|---|---|---|
| `--micro-font-size` | `max(0.625em, 0.625rem)` | The tier's type, never below 10px. |
| `--micro-height` | `calc(16em / 10)` | The row (16px); `calc(24em / 10)` on coarse pointers. |
| `--micro-padding` | `0em 0.3em` | Inside a control. |
| `--micro-gap` | `0.4em` | Between the items of a bar, and its inline padding. |
| `--micro-radius` | `calc(var(--radius) / 2)` | Bars, menus, pickers; controls inside round a third less. Follows the `--radius` dial (re-declared by the `.ui-*` variants). |
| `--micro-wash`, `--micro-wash-on` | `18%`, `28%` | Hover, and on. |
| `--micro-muted` | solved (67.3%) | Secondary text, as an alpha of the current color. |
| `--micro-value-width` | `4ch` | The slot of a value. |
| `--micro-range-width` | `6em` | The slider's width. |
| `--micro-halo` | hook | The ring around a bar; defaults to `0 0 0 1px var(--color-surface)` per element. |
