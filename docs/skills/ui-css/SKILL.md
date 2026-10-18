---
name: ui-css
description: build semantic HTML with ui.css primitives first, inline styles next, and component-scoped CSS when needed
---

# About the skill

Use this skill when building or editing HTML styled with `ui.css`.

`ui.css` is a composition system, not a reason to recreate its primitives under
new names. Prefer semantic HTML, built-in components, and existing utilities
over bespoke selectors and one-off presentation markup.

## Non-negotiable markup policy

- Use the semantic element first: `button` for actions, `a` for navigation,
  native `input`/`select`/`textarea` for fields, `details` for disclosure,
  `dialog` and `[popover]` for native overlays, and `progress`/`meter` for
  progress.
- Do not add a custom class for layout, spacing, sizing, color, typography,
  rounding, shadows, or a familiar UI component until you have checked the
  ui.css primitives below.
- Prefer inline styles over standalone CSS rules when no ui.css primitive fits.
- Scope custom CSS rules by `.ComponentName`. Select.js adds component name
  classes automatically; do not add them explicitly to template markup.
- Do not use `data-*` attributes as styling selectors. Reserve them for
  application data, JavaScript hooks, and test hooks.
- Do not add generic visual classes such as `header`, `toolbar`, `card-title`,
  `actions`, `muted`, or `primary-button` when ui.css classes and semantic
  elements express the intent. Use custom styling classes only within
  component-scoped rules when primitives and inline styles are insufficient.
- Keep wrapper elements only when they add document semantics, a layout
  relationship, or are required by a component's documented structure.

# Working model

`ui.css` composes these layers:

- `tokens`: design variables for spacing, radii, colors, motion, and sizing
- `layout`: structure, positioning, flex, grid, sizing, and overflow
- `colors`: background, text, border, and outline color composition
- `controls` and `components`: interactive and content primitives
- `style` and `text`: spacing, depth, rounding, typography, and visibility

Author in this order:

1. Choose semantic HTML or a built-in component.
2. Choose its built-in semantic and presentation variants.
3. Compose the parent and sibling layout.
4. Add color utilities to standalone surfaces or content only when the
   component variant does not already express the intent.
5. Add spacing, rounding, depth, or text utilities only when still needed.
6. Use inline styles for remaining element-local declarations.
7. Use component-scoped CSS for requirements inline styles cannot express,
   such as pseudo-classes, pseudo-elements, media queries, or container queries,
   or when sharing declarations within a component avoids duplication.

# Layout guidance

Start with the smallest structural primitive that matches the UI:

- `.row` for horizontal flex layout; it already centers items.
- `.stack` for vertical flex layout.
- `.grid col-*` for a deliberately fixed equal-column grid.
- `.grid-items` for a responsive item grid.
- `.centered` when both axes should center content.

Common layout classes:

- Flow and alignment: `.row`, `.stack`, `.wrap`, `.stretch`, `.top`, `.end`,
  `.fill`, `.filled`, `.justify-between`, `.items-baseline`
- Gap scale: `.g-0` through `.g-10`
- Grid: `.grid`, `.grid-items`, `.col-1` through `.col-8`, `.span-1` through
  `.span-8`
- Positioning: `.rel`, `.abs`, `.fix`, `.sticky`, `.cover`, `.to-t`, `.to-r`,
  `.to-b`, `.to-l`, and corner variants such as `.to-tl` and `.to-br`
- Fill and fit: `.fit`, `.fit-w`, `.fit-h`, `.fit-min`, `.fit-max`,
  `.fit-content`, `.fit-page`, `.fit-text`, `.fit-screen`, `.expand`,
  `.fill-w`, `.fill-h`, `.fill-screen`
- Width limits: `.limit-text`, `.limit-content`, `.limit-page`
- Overflow: `.overflow`, `.overflow-x`, `.overflow-y`, `.noflow`
- Clipping and shrink: `.overflow-hidden` (scroll container), `.noflow` (clip),
  `.min-w-0`, `.min-h-0`
- Scrollbars: `.sb-thin` (standard thin), `.sb-thinner` (3px webkit pseudos with a thin fallback); thumb themable via `--sb-thumb`

Prefer these patterns:

- Toolbar: `.row g-2` (do not add `.middle`; `.row` already does that)
- Form section: `.stack g-3`
- Responsive card collection: `.grid-items g-3`
- Fixed-column card collection: `.grid col-2 g-3`
- Expanding content beside a fixed control: parent `.row`, growing child `.fill`
- Full-card overlay: parent `.rel`, overlay child `.cover`

Avoid custom flex/grid declarations and hardcoded dimensions before trying
`.row`, `.stack`, `.grid`, `.grid-items`, `.fill`, `.wrap`, `.col-*`,
`.span-*`, `.limit-*`, `.w-*`, `.w-*p`, `.w-*bl`, and `.fit-*`.

# Color guidance

Use component variants before raw color utilities on components. Use the color
utilities for standalone surfaces, text, borders, and outlines.

Apply classes:

- `.bg` applies the computed background color
- `.tx` applies the computed text color
- `.bd` applies border color, width, and style
- `.ol` applies outline color and width

Semantic colors are `primary`, `secondary`, `tertiary`, `neutral`, `success`,
`info`, `warning`, `danger`, `error`, `paper`, `ink`, and `accent`.

Color composition:

- Base: `.bg-primary`, `.tx-ink`, `.bd-neutral`
- Tint target: `.bg-to-paper`, `.tx-to-ink`, `.bd-to-white`
- Blend: `.bg-2b` is closer to the tint; `.bg-8b` is closer to the base
- Opacity: `.bg-5o`, `.tx-8o`, `.bd-4o`, `.ol-6o`
- Reset: `.nobg`, `.notx`, `.nobd`, `.nool`

Useful standalone recipes:

- Filled surface: `class="bg bg-primary bg-to-paper bg-2b tx"`
- Soft border: `class="bd bd-neutral bd-to-paper bd-6b"`
- Muted surface: `class="bg bg-neutral bg-to-paper bg-2b bg-6o"`
- Emphasis text: `class="tx tx-primary tx-to-ink tx-7b"`

Pairing `.bg` and `.tx` uses `contrast-color()` in supporting browsers. It is
progressive enhancement, so prefer a component's semantic variant whenever it
already provides its own coordinated contrast and states.

# Components and controls

Use the existing primitive rather than inventing its markup and CSS.

## Native controls

- Actions: `button`; use `.button` only when a non-button host must look like
  an action.
- Fields: native `input`, `textarea`, and `select` are styled without an
  `.input`, `.textarea`, or `.select` class. Add those classes for a
  non-native host or composite field wrapper.
- Field composition: `.field` and `.hint`; use `.group`
  for joined field/action controls.
- Stateful inputs: native checkbox/radio inputs, `.toggle`, `.range`, and
  `input[type=checkbox][role=switch]`.
- Choice controls: `.selector` for input-and-label segments, `.selector.toggle`
  for button segments, and `.tabs` with `.tab` for tab navigation.
- Selectable content: `.selectable` only when application code also supplies
  the required keyboard behavior and semantics. Prefer a real button or link.

Common variants:

- Semantics: `.primary`, `.secondary`, `.success`, `.warning`, `.danger`,
  `.neutral`
- Presentation: `.outline`, `.ghost`, `.blank`, `.icon`, `.compact`, `.onoff`
- Persistent state: native `checked`/`disabled`, `aria-pressed="true"`,
  `aria-selected="true"`, `.selected`, `.active`, or `.disabled` as required
- Explicit visual state for demos or application state: `.hover`, `.focus`,
  `.active`, `.disabled`
- Range progress: `.tinted` with an application-updated `--range-progress`
  percentage

## Content and native-surface primitives

- Surfaces: `.card`, `.panel`, `.alert`
- Compact status/content: `.pill`, `.badge`, `.count`, `.status`
- Navigation: `.breadcrumbs`, `.pagination`, `.tabs`, `.buttons`
- Disclosure: `details.section`, `details.accordion`, `details.tree`
- Feedback: `progress`, `meter`, `.skeleton.line`, `.skeleton.box`,
  `[aria-busy="true"].loading`
- Overlays: native `dialog`, `[popover]`, `.popover`, and `.tooltip`
- Other composition: `.avatar`/`.avatars`, `.attachment`, `.divider`,
  `.toast`/`.toasts`, `.panels`

Prefer these recipes:

- Primary action: `<button class="primary">Save</button>`
- Secondary action: `<button class="outline neutral">Cancel</button>`
- Quiet icon action: `<button class="ghost icon" aria-label="More options">…</button>`
- Toggle action: `<button class="onoff primary" aria-pressed="true">Enabled</button>`
- Plain field: `<input type="email" name="email">`
- Variant field: `<input type="email" name="email" class="outline primary">`
- Content card: `<article class="card stack g-2">…</article>`
- Muted outline badge: `<span class="pill outline neutral">Draft</span>`
- Color reset wrapper: `<section class="reset-bd">…</section>` resets inherited
  border recipes on direct children

Component composition rules:

- Use a component's semantic and presentation variants before adding `bg-*` or
  `tx-*` utilities to it.
- Use layout utilities to place or size a component, not to rebuild its
  internal states.
- Use `.row`, `.stack`, or `.grid` gaps between siblings rather than margins on
  every child.
- Follow the required structure of structural primitives. For example,
  `.selector` requires direct `input + label` siblings, and `.tabs` requires
  `.tab` children.

# IDs, classes, and inline styles

## IDs

Do not create IDs for styling, component naming, JavaScript selection, or test
hooks. Use an ID when HTML requires a stable reference. `.selector` is the
common case: its hidden direct inputs and sibling labels should use a matching
`id` and `for` so the labels remain accessible and operable.

## Classes

Every class should be one of these:

1. A ui.css layout, color, style, text, control, or component primitive.
2. A documented structural slot required by a ui.css component, such as `.tab`,
   `.media`, `.content`, `.title`, `.description`, `.actions`, or `.handle`.
3. A component name class, automatically added by Select.js when applicable.
4. A component-local styling hook used only in `.ComponentName`-scoped rules
   when primitives and inline styles are insufficient.
5. An application-owned behavior hook.

If a proposed class does not fit one of these categories, remove it and
compose existing primitives instead.

## Inline styles

Check ui.css primitives first. If none fits, prefer inline styles for
element-local declarations, whether static or runtime-driven, rather than
adding a class and standalone rule. Use design tokens instead of hardcoded
colors, spacing, or other values when an appropriate token exists.

Runtime-driven custom properties also belong inline, such as a tinted range's
progress:

```html
<input class="range tinted primary" type="range" value="60" style="--range-progress: 60%">
```

## Component-scoped CSS

When inline styles cannot express the requirement or would duplicate shared
component styling, scope every custom rule by `.ComponentName`, including
rules inside media and container queries. Prefer semantic descendants and
existing component classes; add a local class only when needed. Do not use
`data-*` selectors as an alternative to classes.

Select.js adds the component name class automatically, so a rule such as
`.TagList input:focus-visible` needs no explicit `TagList` class in its template.

# Spacing and finish

After structure and component choice are correct, use `style.js` and `text.js`
utilities sparingly:

- Padding and margin: `.p-0` to `.p-8`, `.m-0` to `.m-8`, and directional
  variants such as `.pt-2`, `.mw-3`, `.pw-2`, `.ph-2`
- Rounding: `.rounded`, `.rounder`, `.roundest`, `.rd`, `.rd-0` to `.rd-4`
- Depth: `.sh-0` to `.sh-4`, `.raised`, `.inset`
- Typography: `.b`, `.h1` through `.h7`, `.t` for prose, `.ellipsis`,
  `.clamp-2`, `.break`, `.break-anywhere`, `.nowrap`, `.t-center`
- Visibility and interaction: `.dim`, `.dimmer`, `.skip`, `.pointer`, `.noev`

Prefer parent `gap` over sibling margins. Do not add padding, shadow, rounding,
or typography utilities merely because a component already has a sensible
default; add them only to express a real visual difference.

# Examples

## Toolbar

```html
<header class="row g-2 p-2 bg bg-paper tx bd bd-neutral bd-to-paper bd-6b">
  <strong class="fill">Project</strong>
  <button class="ghost">Cancel</button>
  <button class="primary">Save</button>
</header>
```

## Responsive cards

```html
<section class="grid-items g-3 limit-page">
  <article class="card stack g-2 sh-1">
    <div class="row g-2">
      <span class="pill compact success">Active</span>
      <strong class="fill">Account</strong>
      <button class="ghost icon" aria-label="Account options">…</button>
    </div>
    <p class="tx tx-neutral tx-to-ink tx-7b">Summary text</p>
    <footer class="row end g-2">
      <button class="outline neutral">Details</button>
      <button class="primary">Open</button>
    </footer>
  </article>
</section>
```

## Field without presentation classes

```html
<label class="field">
  <span>Email address</span>
  <input type="email" name="email" autocomplete="email">
  <small class="hint">Used for account notifications.</small>
</label>
```

## Segmented selector: justified IDs

```html
<div class="selector stretch">
  <input id="report-range-day" type="radio" name="report-range" checked>
  <label for="report-range-day">Day</label>
  <input id="report-range-week" type="radio" name="report-range">
  <label for="report-range-week">Week</label>
  <input id="report-range-month" type="radio" name="report-range">
  <label for="report-range-month">Month</label>
</div>
```

# Source references

- Quick reference: `docs/quickref.md`
- Layout utilities: `src/css/layout.js`, `docs/layout.md`
- Color system: `src/css/colors.js`, `docs/colors.md`
- Control styling: `src/css/controls.js`, `docs/controls.md`
- Component styling: `src/css/components.js`, `docs/components.md`
- Spacing and finish: `src/css/style.js`, `docs/style.md`
- Typography: `src/css/text.js`, `docs/text.md`
- Tokens and defaults: `src/css/tokens.js`, `docs/tokens.md`
