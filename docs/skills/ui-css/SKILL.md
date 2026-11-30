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

0. Choose the look once per project (see "Choosing a look").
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

# Choosing a look

The defaults are designed to look finished on their own: slate neutrals, a
blue primary and violet secondary, 6px radii, hairline edges with a soft
resting shadow, 14px controls on 16px text. Decide the look once, at the root, and never hand-tune
radii, shadows or spacing per component.

- No style direction in the brief: keep the default, but **set a brand
  primary** so the project has its own identity; fills, labels, text pairs
  and checked controls follow:
  `:root { --color-primary-light: #7c3aed; --color-primary-dark: #a78bfa; }`
  Check a custom pair's contrast yourself; the solver runs at build time.
- A direction in the brief: put the closest variant on `<html>`, then set the
  accent:
  - `.ui-crisp`: dense, sharp, bordered (dashboards, admin, data tools)
  - `.ui-soft`: rounded, roomy, borderless cards on shadows (consumer, onboarding)
  - `.ui-editorial`: serif headings, flat, prose-friendly (content, docs, marketing)
- If something still feels off, change a dial (`--radius`, `--density`,
  `--card-shadow`, `--font-heading-family`) at the root rather than restyling
  components. See `docs/variants.md`.
- Asked for a wireframe or mockup: put `.ui-sketch` on `<html>` (hand-drawn
  edges, handwritten type, grayscale with a blue accent) and link the
  Balsamiq Sans webfont. Build with the normal components; removing the class
  later applies the real skin. See `docs/sketch.md`.
- Asked for a retro, 1-bit or classic desktop look: put `.ui-classic` on
  `<html>` (black and white, square frames, hard shadows, presses that invert,
  at the usual sizes) and load the ChicagoFLF webfont with the `@font-face`
  rule in `docs/classic.md`.

# What you get without classes

Plain semantic HTML is already styled, so do not add classes to recreate it:

- `h1`–`h6`: a title scale (28/20/17/16/14/13px), weight 600, no margins.
  Use `h1` for the page title, `h2` for section and card titles, `h3` for
  sub-sections and list-item titles.
- `strong`/`b` are 600; `small` is 0.875em; inline `code` is a soft chip.
- `table`: ruled rows, muted header, flush outer columns, tabular numbers.
- `hr`: a hairline divider.
- Fields, buttons, checkboxes, radios and switches (checked state uses the
  accent).
- `.card`: a raised white surface with a soft shadow and 20px padding.

Use `.t` only for long-form prose (articles, docs), where headings and
paragraphs need vertical rhythm.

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
- Gap scale: `.g-0` through `.g-10`. Spacing is on the 4px grid: steps 1–6
  are `N × 4px` (`.g-3` = 12px, `.p-4` = 16px, `.p-6` = 24px), then 32, 40,
  48, 64. A gap belongs to its container: a nested `.row` / `.stack` without
  a `g-*` class has none, so a title + subtitle stack needs no `.g-0`.
- Grid: `.grid`, `.grid-items`, `.col-1` through `.col-8`, `.span-1` through
  `.span-8`
- Positioning: `.rel`, `.abs`, `.fix`, `.sticky`, `.cover`, `.to-t`, `.to-r`,
  `.to-b`, `.to-l`, and corner variants such as `.to-tl` and `.to-br`
- Fill and fit: `.fit`, `.fit-w`, `.fit-h`, `.fit-min`, `.fit-max`,
  `.fit-content`, `.fit-page`, `.fit-text`, `.fit-screen`, `.expand`,
  `.fill-w`, `.fill-h`, `.fill-screen`
- Width limits: `.limit-text`, `.limit-content`, `.limit-page`
- Stable width: `.widest` sizes a slot to its widest child; children marked
  `aria-hidden="true"` keep their room without showing (switching labels)
- Overflow: `.overflow`, `.overflow-x`, `.overflow-y`, `.noflow`
- Clipping and shrink: `.overflow-hidden` (scroll container), `.noflow` (clip),
  `.min-w-0`, `.min-h-0`
- Scrollbars: `.sb-thin` (standard thin), `.sb-thinner` (3px webkit pseudos with a thin fallback); thumb themable via `--sb-thumb`

Prefer these patterns:

- Toolbar: `.row g-2` (do not add `.middle`; `.row` already does that)
- Form: `.stack g-4`; fields inside a row: `.grid col-2 g-4`
- Page sections: `.stack g-6` (or `g-8` between major sections)
- Title + description: `<hgroup class="stack g-1">`
- Responsive card collection: `.grid-items g-4`
- Fixed-column card collection: `.grid col-2 g-4`
- Expanding content beside a fixed control: parent `.row`, growing child `.fill`
- Full-card overlay: parent `.rel`, overlay child `.cover`
- Property panel (inspector): `.small` on the panel, `.compact` on every
  control, `.grid col-2 g-2` rows of `label.input` fields with `.leading`
  letters or icons and an `aria-label` on each input. Inside a field, ghost
  `.icon` buttons are −/+ steppers and a `select` is a unit menu;
  `.input.progress` around a range is a slider field (see the Inspector
  sections in `examples/specimen/`)
- Data property grid (Visual Basic / Visual Studio style): `.props` with
  `details` categories; one `label` row (name `span`, native editor) per
  property, or a `div` row with an `aria-label` on a checkbox, color or
  button editor
- Dense editor interfaces (canvas overlays, inspectors in a narrow column,
  data grids, timelines): `.micro` on the container or the control, for 10px
  controls on a 16px row with no chrome of their own. Group them on a surface
  with `.pill.micro` (any pill variant); `small` is the secondary text, `hr`
  the separator, `menu[popover]` the menu, `input.scrub` a number to drag
  (wire the gesture with select.js's `scrub()`), and `.widest` keeps a
  switching label's width (see `docs/micro.md`). Use it only where a precise
  pointer is expected and the same settings exist at full size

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

- Colored text: `.tx-{role}` (`tx-success`, `tx-error`, …) is already AA on
  the page in both modes; do not darken it by hand.
- Colored fills: `.bg.bg-{role}` picks a readable label on its own.
- Secondary text (descriptions, metadata): `class="tx-muted"` (≥ 4.5:1 in
  both modes). Tertiary text (section labels): `class="tx-subtle"` (≥ 3:1).
  Do not build muted text from `tx-neutral`/`.dim`: those do not guarantee
  contrast.
- Hairline divider on one side: `class="bd-b"` (also `bd-t`, `bd-l`, `bd-r`)
- Filled surface: `class="bg bg-primary bg-to-paper bg-2b tx"`
- Muted area inside a card or page (preview, figures, inline editor): `class="well p-4"`
  (mode-aware; the `bg-to-paper` recipe stays light in dark mode)
- Emphasis text: `class="tx tx-primary tx-to-ink tx-7b"`

Never paint a page region with a fixed pole (`bg-paper`, `bg-ink`): it does
not follow dark mode. Page and cards already have mode-aware fills.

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
- Pills: bare `.pill` is a neutral chip, `.pill.success` a tinted chip,
  `.pill.solid.success` a filled one. Prefer the tinted default.
- Tabs: bare `.tabs` is the underline strip; `.tabs.group` is the segmented
  track; `.tabs.boxed` is the classic bordered strip.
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
- Item rows: `.item` for one thing in a list (leading `.media` or `.avatar`,
  `.fill` label, details, status pill, one action); `a.item` opens it;
  `.items` joins rows into one bordered list for collections
- Collections: toolbar of search `.input` (with `.leading` icon),
  `.selector.toggle` filters, filter `[popover]`, sort `select`; then `.items`
  or a `table` (`table.compact` for dense views, `th[aria-sort] > button`
  for sortable columns, a checkbox column with a bulk bar in a `.well`)
- Choice rows: `label.choice` around a native radio/checkbox for question
  and approval option lists (`.choice.danger` for a destructive option);
  `.choice.expanded` with a leading `.media` icon tile for guided flows
- Message box: `form.composer` around a `textarea rows="1"` (one field
  that grows with its text) and a `footer` toolbar of `.tag` chips or
  `.attachment`s, ghost icon actions, then the send button, which sits
  at the end; `.composer.row` for a one-line reply
- Other composition: `.avatar`/`.avatars`, `.attachment`, `.divider`,
  `.toast`/`.toasts`, `.panels`

Prefer these recipes:

- Primary action: `<button class="primary">Save</button>`
- Secondary action: `<button class="outline">Cancel</button>`
- Tertiary / dismiss action: `<button class="ghost">Cancel</button>`
- Destructive action: `<button class="danger">Delete</button>`
- Quiet icon action: `<button class="ghost icon" aria-label="More options">…</button>`
- Toggle action: `<button class="onoff primary" aria-pressed="true">Enabled</button>`
- Plain field: `<input type="email" name="email">`
- Variant field: `<input type="email" name="email" class="outline primary">`
- Content card: `<article class="card stack g-3">…</article>`
- Status badge: `<span class="pill success">Active</span>`; neutral: `<span class="pill">Draft</span>`
- Sidebar navigation item: `<a class="button ghost" href="…" aria-current="page">General</a>`;
  for an accent-filled selection (macOS-style sidebar) add a semantic class to
  the current item only: `<a class="button ghost primary" href="…" aria-current="page">`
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

# Polish checklist

Before finishing, check the screen against these:

- One primary button per region; pair it with `outline` (secondary) or
  `ghost` (dismiss). Destructive actions use `.danger`.
- A visible hierarchy: one `h1` per page, `h2` for sections and card titles,
  descriptions in `.tx-muted` directly under their title.
- Consistent rhythm: one gap step inside a component (`g-2`/`g-3`), one larger
  step between components (`g-4`/`g-6`), one more between page sections.
- Content width is limited (`.limit-page`, `.limit-content`, `.limit-text`)
  and centered; nothing spans a 2000px line.
- Status is a pill, not colored text; numbers in tables stay right-aligned
  (`.t-right`) when they are compared.
- Nothing hand-tuned: no custom radii, shadows, colors or pixel paddings.
  If the result needs them, change a dial at the root instead.
- Check dark mode by adding `.dark` to `<html>`.

# Spacing and finish

After structure and component choice are correct, use `style.js` and `text.js`
utilities sparingly:

- Padding and margin: `.p-0` to `.p-8`, `.m-0` to `.m-8`, and directional
  variants such as `.pt-2`, `.mw-3`, `.pw-2`, `.ph-2`
- Rounding: `.rounded`, `.rounder`, `.roundest`, `.rd`, `.rd-0` to `.rd-4`;
  one corner or side with `.rd-tl` (`tr`, `bl`, `br`, `t`, `r`, `b`, `l`),
  squared again with `.nord-tl` and the like
- Depth: `.sh-0` to `.sh-5` (soft vertical elevation; cards already have
  `.sh-1`), `.raised`, `.inset`
- Typography: `.b`, `.h1` through `.h7`, `.t` for prose, `.ellipsis`,
  `.clamp-2`, `.break`, `.break-anywhere`, `.nowrap`, `.t-center`
- Visibility and interaction: `.dim`, `.dimmer`, `.skip`, `.pointer`, `.noev`

Prefer parent `gap` over sibling margins. Do not add padding, shadow, rounding,
or typography utilities merely because a component already has a sensible
default; add them only to express a real visual difference.

# Examples

Complete app screens built only from these recipes live in
`examples/apps/` (`dashboard.html`, `settings.html`).

## App header

```html
<header class="row g-3 pw-6 ph-3 bd-b">
  <strong class="fill">Project</strong>
  <input type="search" placeholder="Search…" aria-label="Search" style="max-width: 16rem">
  <button class="ghost">Docs</button>
  <button class="primary">New project</button>
</header>
```

## Page with a section header

```html
<main class="limit-page stack g-6 pw-6 ph-6" style="margin-inline: auto">
  <section class="row g-3">
    <hgroup class="fill stack g-1">
      <h1>Projects</h1>
      <p class="tx-muted">Everything deployed from your organisation.</p>
    </hgroup>
    <button class="outline">Export</button>
    <button class="primary">New project</button>
  </section>
  …
</main>
```

## Responsive cards

```html
<section class="grid-items g-4">
  <article class="card stack g-3">
    <div class="row g-2">
      <h3 class="fill">Account</h3>
      <span class="pill success">Active</span>
      <button class="ghost icon compact" aria-label="Account options">…</button>
    </div>
    <p class="tx-muted">Summary text</p>
    <footer class="row end g-2">
      <button class="outline">Details</button>
      <button class="primary">Open</button>
    </footer>
  </article>
</section>
```

## Stat card

```html
<article class="card stack g-1">
  <small class="tx-muted">Requests</small>
  <strong class="h3">1.28M</strong>
  <small class="tx-muted"><span class="tx tx-success">+12%</span> from last week</small>
</article>
```

## Settings form in a card

```html
<form class="card stack g-4">
  <hgroup class="stack g-1">
    <h2>Project settings</h2>
    <p class="tx-muted">Changes apply on the next deploy.</p>
  </hgroup>
  <label class="field"><span>Name</span><input type="text" name="name"></label>
  <label class="row g-2"><input type="checkbox" role="switch" checked> Enable autoscaling</label>
  <hr>
  <footer class="row end g-2">
    <button type="button" class="ghost">Cancel</button>
    <button class="primary">Save changes</button>
  </footer>
</form>
```

## Data table

```html
<table>
  <thead><tr><th>Name</th><th>Role</th><th class="t-right">Seats</th></tr></thead>
  <tbody>
    <tr><td>Sam Kim</td><td><span class="pill primary">Owner</span></td><td class="t-right">4</td></tr>
  </tbody>
</table>
```

## Empty state

```html
<section class="card stack g-3 centered t-center p-8">
  <h3>No integrations yet</h3>
  <p class="tx-muted limit-text">Connect Slack or GitHub to get notified about deploys.</p>
  <button class="primary">Add integration</button>
</section>
```

## Sidebar app shell

The sidebar is sticky and spans the full viewport height, so its edge runs
the length of the page and it stays put while the content scrolls. `.row.top`
on the shell keeps the main column at its natural height; `.noshrink` holds
the sidebar width and `.overflow-y` scrolls a long nav. Section labels use
`.pw-4` so they align with the link text inside the ghost buttons.

```html
<body class="row top" style="min-height: 100vh">
  <nav class="sticky to-t noshrink overflow-y stack g-1 p-4 bd-r" style="width: 15rem; height: 100dvh" aria-label="Settings">
    <small class="pw-4 pt-4 pb-1 tx-subtle caps">Workspace</small>
    <a class="button ghost" href="#general" aria-current="page">General</a>
    <a class="button ghost" href="#members">Members</a>
  </nav>
  <main class="fill stack g-8 pw-8 ph-6 limit-content">…</main>
</body>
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
- Micro tier: `src/css/micro.js`, `docs/micro.md`
- Spacing and finish: `src/css/style.js`, `docs/style.md`
- Typography: `src/css/text.js`, `docs/text.md`
- Tokens and defaults: `src/css/tokens.js`, `docs/tokens.md`
- Variants and dials: `src/css/variants.js`, `docs/variants.md`
- Wireframe theme: `src/css/sketch.js`, `docs/sketch.md`
- 1-bit desktop theme: `src/css/classic.js`, `docs/classic.md`
- Baseline elements: `src/css/reset.js`, `docs/reset.md`
