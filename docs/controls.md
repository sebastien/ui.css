# Controls Module (`controls.js`)

## Interactive UI components and form controls

The `controls.js` module provides comprehensive styling for interactive elements like buttons, inputs, toggles, and selectable lists. It handles hover, focus, active, and selected states automatically.

### Main Components:

- `button`, `.button`: Standard button styling with configurable fonts and colors. Native `button`/`input` actions center their label, so a full-width (stretched) button stays centered; `.button` hosts such as navigation links keep start alignment.
- `.selectable`: Base class for interactive items (list items, cards) that share button-like state logic but may have different layouts.
- `input`, `.input`: Standard text input styling.
- `input[type="file"]`, `.input.file`, `.file`: The `::file-selector-button` is styled as the field's action part, joined to the filename like a button group, and fills the full row height (flush with the field's edges). Semantic colors (`.primary`, `.danger`, …) retint only the button; `.compact` / `.tight` and `:disabled` apply.
- `input[type="color"]`: A square swatch at the field row height (`.compact`: the compact row), framed by the field chrome. Inside a composite `.input` it becomes an icon-sized chip (`--field-icon-size`) beside the value, for swatch + hex fields.
- `input[type="number"]`: Inside a composite `.input`, or with `.nospin`, the native steppers are hidden; the arrow keys still step the value.
- Composite `.input` slots beyond text: a `button.icon` (−/+ steppers, clear, reveal) centers on the row; a `select` is a content-sized unit or mode switcher in the slot color (add `.unit` to frame it as a tinted segment), needing no script to switch; an `input[type=range]` is an inline slider between the leading label and the value.
- `.input.progress`: Progress field. The range covers the whole field and fills it up to the value with a hairline handle, like the slider fields of 3D and motion tools: a click anywhere selects a value, a drag scrubs it, and the arrow keys step it. The bar is pure CSS; the value text in a slot is application-owned. The fill and handle follow `--control-checked` (semantic classes re-point it); set `--field-progress-fill` to retheme the fill.
- `textarea`, `.textarea`: Multi-line text input styling.
- `input[type="checkbox"]`, `.checkbox`: Custom styled checkboxes with `:checked` markers.
- Checked checkboxes, radios and switches fill with `--control-checked` (the accent, primary by default) and a contrasting mark. A semantic class re-points it (`.success`, `.danger`, …); add `.neutral` for the quiet grey look.
- `input[type="radio"]`, `.radio`: Custom styled radio buttons.
- `.toggle`: Switch/toggle control (often used with a hidden checkbox).
- `input[type=checkbox][role=switch]`: Switch control with a pill track (set `--toggle-border-radius` or add `.squared` to reshape). The knob is flat by default; add `.shadow` for a knob shadow. The off track is `--toggle-track`, one opaque grey solved at build time to keep 3:1 against the surface and the paper knob in both modes (page or card); hover deepens it to `--toggle-track-hover`. A semantic class only colors the on state.
- `.smaller`, `.smallest` on switch controls: Reduced track sizes; both sizes can be themed with `--toggle-width-smaller`, `--toggle-height-smaller`, `--toggle-width-smallest`, and `--toggle-height-smallest`.

### Style Variants:

- `.neutral`, `.primary`, `.secondary`, `.success`, `.warning`, `.danger`: Semantic color variants. `.neutral` is explicit on filled buttons (light surface) and on `.outline` / `.ghost` (medium chrome); bare `.outline` / `.ghost` default to ink.
- `.outline`: Transparent background with a visible border of the current color.
- `.onoff`: Ghost-like button with no border by default; add `.selected` or `aria-pressed="true"` to show the filled semantic state.
- `.ghost`: Fully transparent background and border; only shows state on interaction. Hover and focus keep the borderless chrome — only a state class (`.success`, `.complete`, `.warning`, `.error`, `.danger`) or `.tinted` adds a border.
- `.outline[aria-pressed=true]`: A pressed outline toggle keeps the outline's pressed wash, or the theme's selection (`--selected-bg`, `--selected-text`).
- `.ghost[aria-current]`: The current item of a navigation list keeps a solid neutral wash with the mode text, or the theme's selection (`--selected-bg`, `--selected-text`). Add a semantic class to the current item (`.ghost.primary[aria-current="page"]`) for an accent-filled selection, as in a macOS sidebar; its label switches to the filled-button label that contrasts with the accent.
- `.blank`: No visual chrome at all (no background, border, outline, or padding).
- `.icon`: 1:1 aspect ratio button with minimal padding.
- `.compact`: reduced padding for buttons, fields, selectors, tabs, and listbox options.
- `.small`, `.smaller` on checkboxes and radios: reduced control size.
- `.round` on checkboxes: circular checkbox shape.
- `.small`, `.smaller` on range inputs: reduced track/thumb scale and control height.
- `.expandable` on a text input: starts as a square icon control, expands to the available width on focus, and stays expanded while it has a value. Add `.roundest` for a circular collapsed control. Include a placeholder for the empty-state behavior; the search icon is decorative, so give the input an accessible name.
- Text-size utilities such as `.small` and `.smaller` can be combined with `.expandable` to scale the text and its `em`-sized collapsed icon control.
- `.default`: Emphasized button style with a visible outline.
- `.tinted` (fields / `.selector`): Pure accent at low opacity (no paper blend); hover/focus do not force full opacity.
- `.tinted` (range): Accent progress track; set `--range-progress` to the current percentage for the WebKit gradient implementation. The filled and empty parts share one track edge in every engine (Firefox also fills untinted ranges natively, in the accent).
- `.shadow` on switches: Adds a shadow to the knob; switches are flat by default.
- `.outline` on switches: Transparent track when off, neutral when checked without a semantic class, and semantic-colored when checked with a color class.
- Fields: semantic color always drives the border; text stays ink unless `.colored`.
- `.colored` (fields / `.selector`): Accent text (and stronger border on fields). On `.selector`, unselected labels also get accent text/border; only the checked option is accent-filled by default.
- `.selector` item colors: Add a semantic color class to an individual label; its checked, active, tinted, and colored states use that item color.
- `.selector.horizontal`, `.selector.vertical`: Joined horizontal or vertical selector items. Horizontal is the default.
- `.selector.toggle`: Segmented pill button group. Direct `button` children select with `[aria-pressed=true]` or `.selected`; `aria-pressed=false` (or `.selected` absent) is the resting state. Use it for view/range switchers, including buttons that open a dialog. The track takes the field row height (`.compact`: the compact row) and its buttons stretch into it, so a toggle lines up with the fields beside it; `.icon` options stay square. The selected option is the raised surface: white in light mode, lifted toward paper in dark mode so it reads a step above the track, with the mode text; a theme's selection (`--selected-bg`, `--selected-text`) replaces both.
- `.selector.toggle.stretch`: Fills its container (a panel row, a grid cell) and shares the width equally between options.
- `.selector.toggle.smaller`, `.selector.toggle.smallest`: Reduced segmented toggle typography and button padding.
- `.tabs`: Underline strip (default): a hairline rule, muted inactive tabs, and a 2px active indicator (`--tab-indicator`). `.tabs.outline` is an alias.
- `.tabs.boxed`: Classic bordered tab strip with the selected tab visually joined to the content below.
- `.tabs.group`: Filled, rounded tab group presentation.
- `.tabs.compact` or `.tab.compact`: Reduced padding for tab navigation, applied across every presentation (plain, group, outline, bar). `.compact` on the container tightens all tabs; `.tab.compact` tightens one. The group container also tightens its own fill.
- `.tabs.compacted`: Full-width bar with min-content tabs that do not stretch; tab padding is unchanged. Add `.tabs.wrap` to let tabs wrap when they exceed the parent width.
- Underline tabs show muted inactive tabs (the neutral role mixed toward the text role) and ink active tabs by default, plus a `::after` active indicator. A semantic color on the tab bar makes inactive tabs ink and active tabs use that semantic color.
- `.tabs.bar`: Joined, bordered horizontal bar (Apple-style) with a solid accent fill and contrast text on the active tab, like a checked `.selector`. Add a semantic color to the bar (`.tabs.bar.primary`) or an individual tab; horizontal only.
- `.tabs.vertical`: Stacks tabs vertically; on the underline strip, the border and active indicator are on the right by default. Add `.left` or `.right` to choose the bar side.
- Tabs paint through the background color channel, so `.bg-*` color, tint, blend, and opacity modifiers apply to `.tabs` and `.tab` (for example `.tab.primary.active.bg-2o`).
- `select[multiple]`: Native vertical listbox with selector-like option rows. `select.vertical` opts into the same styling; pair it with `size` to render a listbox and control visible rows.

### Component States:

- `:hover`, `.hover`: Mouse over effect.
- `:active`, `.active`: Click/press effect.
- `:focus`, `:focus-visible`, `.focus`: Keyboard focus ring.
- Field `.success` / `.complete`, `.warning`, `.error` / `.danger`, and
  `[aria-invalid="true"]` use their state border token for both border and focus
  outline (`--field-success-border`, `--field-warning-border`, `--field-error-border`).
  Error ARIA state takes precedence over success/warning; applications own validation.
  A composite `.input` takes the error border when a control directly inside it
  carries `[aria-invalid="true"]`, so the attribute stays on the real input.
  Without a state token, the standard focus-outline recipe remains in effect.
- `.selected`, `:checked`, `.checked`: Persistently selected state.
- `:disabled`, `.disabled`: Visual dimming and `pointer-events: none`. On `.selector`, either mark the hidden `input` with `disabled` or add `.disabled` to a `label` (or to the whole `.selector`) to disable individual items; on `.tabs`, add `disabled` / `.disabled` to a `.tab`. A composite `.input` whose field control is `disabled` dims like a plain disabled field; a disabled sibling button inside it does not.

### Color model

Controls derive all their colors from `color-mix()` expressions over four
channels — `color` (accent), `background` (surface), `border`, `outline` —
each driven by four variables: `base`, `tint`, `blend`, `opacity`.

- `--accent` is the inheritable semantic identity. Variant classes set it
  alongside the compatible `--control-color-base` input.
- `--control-color-*` drives coordinated accent state behavior.
- `--control-background-*` is the **surface**: the background the control sits
  on. It is **element-scoped by design**: controls pin it on themselves, so an
  inherited value from an ancestor can never defeat the accent variants.
  Only set it through selectors that target controls directly
  (e.g. `input, textarea, select { --control-background-base: … }`), never on
  containers — a container-level value would be inherited by every descendant
  control and silently override their variant colors.
- Actions (buttons) fill from `--background-color-{semantic}` when set, else
  the solid semantic color. Default/neutral buttons use the light
  `--background-color-neutral` surface; medium `--color-neutral` stays for
  borders and chrome. Checked checkboxes, radios and switches fill from
  `--control-checked` (the accent by default).
- Fields sit on the mode-aware raised surface (`--color-raised`) with a resting
  `--control-shadow`, a 14px type size, and a 36px row. Labels in `.field`
  match the control size at medium weight; `.hint` and placeholders use the
  solved muted / subtle text colors. Textareas keep a three-line floor (field
  sizing would otherwise ignore `rows`) and use `--textarea-padding`
  (`0.75em 0.875em`), so the first line is inset as far from the top as the
  text is from the side.
- Custom selects (`appearance: base-select`) show a muted chevron and lay out
  their picker only while open.
- Decorative edges (`.bd`, cards, alerts, tabs) use `--border-color-*`
  (softer, default opacity 0.35). Interactive chrome (outline buttons,
  checkboxes, inputs) uses `--control-border-*`, solved to the 3:1 non-text
  floor in both modes (default opacity 0.498).
  Fields follow control; set `--field-border-*` to override inputs only.
  Semantic classes override the border from the accent. Focus rings use the
  mode-paired link color (primary in light mode) at the alpha that clears
  3:1; semantic classes ring in their own hue.
- Field/selector `.tinted` applies a soft wash of the main accent
  (`--control-color-base`, primary unless a semantic class is set). Semantic
  classes alone only set the accent (border/focus); they do not recolor the fill.

### Difference with utility-only frameworks:

- Components coordinate `--control-{color,background,border,outline}-*`
  variables internally; states (hover/active/checked) only adjust blend and
  opacity, so theming a handful of variables restyles every state.
- States are coordinated across different component types for a consistent feel.
- Automatic contrast calculation for text inside accent-filled controls
  (`contrast-color()` against the control background).

### Using

```html
<!-- Semantic buttons -->
<div class="row g-2">
    <button class="primary">Submit</button>
    <button class="outline danger">Delete</button>
    <button class="ghost">Cancel</button>
</div>

<!-- Toggle-style actions -->
<div class="row g-2">
    <button class="onoff primary">Off</button>
    <button class="onoff primary selected">On</button>
</div>

<!-- Form controls -->
<div class="stack g-2">
    <input type="text" placeholder="Username" class="success">
    <input type="search" class="expandable" placeholder="Search" aria-label="Search">
    <textarea placeholder="Bio"></textarea>
    <label class="row g-2 middle pointer">
        <input type="checkbox" class="primary">
        <span>Accept terms</span>
    </label>
</div>

<!-- Per-item selector colors -->
<div class="selector tinted colored">
    <input id="normal" type="radio" name="action">
    <label for="normal">Normal</label>
    <input id="delete" type="radio" name="action">
    <label for="delete" class="danger">Delete</label>
</div>

<!-- Native multi-select listbox -->
<select name="roles" multiple size="4">
    <option value="reader">Reader</option>
    <option value="writer" selected>Writer</option>
    <option value="editor">Editor</option>
    <option value="admin">Admin</option>
</select>

<!-- Styled horizontal single-choice selector -->
<div class="selector horizontal">
    <input id="day" type="radio" name="range" checked>
    <label for="day">Day</label>
    <input id="week" type="radio" name="range">
    <label for="week">Week</label>
</div>

<!-- Styled vertical multi-choice selector -->
<div class="selector vertical">
    <input id="email" type="checkbox" name="channels" checked>
    <label for="email">Email</label>
    <input id="push" type="checkbox" name="channels">
    <label for="push">Push</label>
</div>

<!-- Segmented toggle button group -->
<div class="selector toggle">
    <button type="button" aria-pressed="false">7D</button>
    <button type="button" aria-pressed="true">1M</button>
    <button type="button" aria-haspopup="dialog" aria-expanded="false">Custom</button>
</div>

<!-- Range progress and switches -->
<input class="range tinted primary" type="range" min="0" max="100" value="60" style="--range-progress: 60%">
<input type="checkbox" role="switch" class="shadow">
<input type="checkbox" role="switch" class="outline primary" checked>

<!-- Dense property rows: .small scales every em-based control down, .compact
     takes the compact row. The prefix letter is not a label: name each input. -->
<div class="small grid col-2 g-2">
    <label class="input compact"><span class="leading">X</span><input type="number" value="120" aria-label="X position"></label>
    <label class="input compact"><span class="leading">Y</span><input type="number" value="48" aria-label="Y position"></label>
    <span class="input compact span-2">
        <input type="color" value="#3b82f6" aria-label="Fill color">
        <input value="3B82F6" aria-label="Fill hex">
    </span>
    <div class="selector toggle compact stretch span-2" role="group" aria-label="Text align">
        <button class="icon" type="button" aria-pressed="true" aria-label="Align left">…</button>
        <button class="icon" type="button" aria-pressed="false" aria-label="Align center">…</button>
    </div>
    <!-- −/+ steppers: the application calls stepUp()/stepDown() on click -->
    <span class="input compact">
        <input type="number" value="1" step="0.5" aria-label="Stroke weight">
        <button class="ghost icon" type="button" tabindex="-1" aria-label="Decrease stroke weight">−</button>
        <button class="ghost icon" type="button" tabindex="-1" aria-label="Increase stroke weight">+</button>
    </span>
    <!-- Unit menu: a native select, no script -->
    <span class="input compact">
        <input type="number" value="100" aria-label="Width">
        <select aria-label="Width unit"><option>px</option><option selected>%</option></select>
    </span>
    <!-- Progress field: the application updates the value text on input -->
    <label class="input compact progress span-2">
        <span class="leading">Opacity</span>
        <input type="range" min="0" max="100" value="80" aria-label="Opacity" aria-valuetext="80%">
        <span class="trailing">80%</span>
    </label>
</div>
```

Native `select` options are browser-owned UI, so `select.horizontal` cannot be
rendered as a selector-style segmented control reliably. Use
`.selector.horizontal` when that presentation is required.

Browsers may retain platform-specific selection highlights for native listboxes,
but ui.css supplies the option-row styles wherever the browser permits them.

### API

`controls.js` composes its output from internal factory functions; there is no
public runtime API. The theming surface is the set of CSS variables consumed
via fallback chains:

- `--control-{color,background,border,outline}-{base,tint,blend,opacity}`:
  per-channel color computation.
- `--control-font-*`, `--control-padding`, `--control-padding-{compact,tight}`, `--control-gap`,
  `--control-border-width`, `--control-border-radius`,
  `--control-outline-width`: shared geometry.
- `--field-font-size`, `--field-padding`, `--field-padding-{compact,tight}`, `--field-border-radius`,
  `--field-border-{base,tint,blend,opacity}`,
  `--action-font-size`, `--action-padding`, `--action-border-width`, `--action-border-radius`,
  `--action-outline-width`: per-kind geometry and typography overrides
  (fields vs actions). These fall back to the shared `--control-*` tokens.
- `--{checkbox,radio,toggle,range,select,selector}-*`: per-component sizing.
- `.bd-*` / `.ol-*` color, tint, blend and opacity modifiers publish
  `--border-{base,tint,blend,opacity}` / `--outline-{base,tint,blend,opacity}`.
  Controls and fields consume them ahead of the `--control-*` tokens, so the
  modifiers reach interactive chrome even without the `.bd` / `.ol` apply class.
  Fields take `--field-border-*` first, then `--border-*`, then `--control-border-*`.

> Migration: the old `--input-*` field namespace was renamed. Use `--field-*`
> for the field-specific channel and `--control-*` for the shared interactive
> one (`--input-border-opacity` → `--field-border-opacity`). No aliases remain.
>
> Field density is now themed through `--field-padding-{compact,tight}`.
> Fields no longer read `--control-padding-compact` / `--control-padding-tight`;
> set the `--field-padding-*` tokens to retheme field padding.

Note: `input[type=submit]`, `input[type=button]`, and `input[type=reset]` are
styled as actions, not fields.
