# Reset Module (`reset.js`)

## Baseline browser normalization and consistent defaults

The `reset.js` module establishes a consistent cross-browser baseline. It removes aggressive browser defaults and applies the project's design tokens (fonts, sizes, colors) to standard HTML elements.

### Universal Reset (`*`):

- Sets `box-sizing: border-box`.
- Removes all default `margin` and `padding`.
- Resets `border` and `outline` to `0px solid transparent`.
- Unsets `font-style` and `font-weight`.
- Applies the baseline text font family and line height.
- Removes default `list-style-type`.
- Sets `background-color: transparent`.
- Optimizes text rendering (`optimizeLegibility`).

### Element-Specific Resets:

- `html`, `body`: Applied baseline typography and scroll behavior.
- `h1-h7`: Unsets margins; applies the heading font family (sizes come from the baseline below).
- `input`, `select`, `textarea`, `button`: Normalizes appearance (`appearance: none`), display mode (`inline-flex`), and typography using control-specific tokens.
- `a`: Unstyled — inherits color, no decoration, no hover/visited effects; `a[href]` gets `cursor: pointer`.
- `summary`: Hides the default disclosure marker.

### Baseline elements:

Plain semantic HTML reads as finished UI without `.t`. Margins stay zero (spacing is the parent's job through `gap`); `.t` layers prose rhythm on top. These rules live in the reset layer, so every component and utility overrides them.

- `h1`–`h6`: Size from `--heading-scale-h1…h6`, `--heading-weight` (600), `--heading-leading`, `--heading-tracking`, and `text-wrap: balance`.
- `p`: `text-wrap: pretty`.
- `strong`, `b`: Weight 600. `em`, `i`: Italic. `small`: `0.875em`.
- `code`, `kbd`, `samp`, `pre`: Code font at `0.875em`; inline `code` gets a soft chip.
- `hr`: A 1px hairline in the structural border color.
- `legend`: Medium weight.
- `table`: Full width, collapsed, tabular numbers. Cells are padded and ruled with a hairline; outer columns are flush so the table aligns with surrounding text, and the last row has no rule. `thead th` is `0.875em`, medium weight, in the muted text color.

### Guarded / embed builds (`--guard ".uicss"`):

- Guarding scopes every selector under `.uicss`, so the structural rules compile to `.uicss html`, `.uicss body`, etc. Those only match such elements *inside* a `.uicss` container — an embed page's own `<body>` is an ancestor, never a descendant, so it keeps the UA margin (typically `8px`).
- Embed pages must reset it themselves: `body { margin: 0; }`. Pair with `.fit-screen` (widths are `100%`, not `100vw`) to avoid horizontal overflow.

### Differences with standard CSS resets:

- **Token-Integrated**: Instead of just clearing styles, it immediately applies the `ui.css` design system variables.
- **Aggressive but Safe**: Resets almost everything to `unset` or `0`, forcing the developer to use utility classes or components for intentional styling.
- **Logic-Aware**: Can be wrapped in a `@layer` or a specific selector (like `.reset`) to isolate the effect.

### API

### The `reset` module:

- `reset()`: Generates the baseline normalization rules.
- `vars.font.text.family`, `vars.font.heading.family`, `vars.font.controls.*`: Variables used to set the normalized typography.
