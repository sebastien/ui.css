# Text Module (`text.js`)

## Typography, font properties, and text containers

The `text.js` module provides utilities for styling typography, headings, lists, and prose content. It supports relative and absolute font sizing and a variety of formatting helpers.

### Headings:

- Bare `h1`–`h6` get an app-UI title scale (28, 20, 17, 16, 14, 13px at a 16px base), weight 600, tight tracking and balanced wrapping, with no margins (see `docs/reset.md`).
- `h1.t`–`h7.t` / `.t h1`–`.t h7`: Prose headings with the larger `.t` scale and margins.
- `.h1` through `.h7`: Utility classes to apply heading sizes and weights to any element.
- `h1.sz-N.t` / `.t h1.sz-N`: Heading level with an explicit size modifier (`N` = 0–6, matching `--heading-size-0`–`--heading-size-6`).
- `.noheading`: Resets heading variables (size, amplitude) to a flat 1rem baseline.

### Secondary text:

- `.tx-muted`: Secondary text (descriptions, metadata, hints), solved to ≥ 4.5:1 in both modes and on cards.
- `.tx-subtle`: Tertiary text (section labels, placeholders, large captions), solved to ≥ 3:1.

Both recede the text pole toward the surface they sit on, so they stay correct inside cards and nested `.light`/`.dark` containers. Prefer them to `.dim`, which fades with opacity and does not guarantee contrast.

### Font Properties:

- `.ltr`, `.thinner`: Weight 100.
- `.lt`, `.light`: Weight 200.
- `.r`, `.regular`: Weight 400.
- `.sb`, `.medium`: Weight 500.
- `.b`, `.bold`: Weight 600.
- `.br`, `.bolder`: Weight 700.
- `.bst`, `.boldest`: Weight 800.
- `.mono`, `.sans`, `.serif`, `.script`, `.display`: Font family selection.
- `.italic`, `.em`: Italic style.
- `.u`, `.unl`, `.o`, `.ovl`, `.striked`: Underline, overline, and strikethrough.
- `.tight`, `.tighter`, `.tightest`: Negative letter spacing.

### Font Sizing:

- `.t-smallest` through `.t-largest`: Absolute sizing (rem-based, index 0-6).
- `.smallest` through `.largest`: Relative sizing (em-based, index 0-6).

### Text Container (`.t`):

The `.t` class creates a prose-optimized container where child elements receive semantic styling:
- `p`: Paragraph margins and line height.
- `ul`, `ol`, `dl`: Proper indentation and list markers.
- `blockquote`: Left border with indentation.
- `pre`, `code`: Monospace styling and backgrounds.
- `img`: Block images constrained to the prose width, with intrinsic aspect ratio preserved.
- `a`: Underlined link styling with hover effects. All `a[href]` elements receive
  a keyboard `:focus-visible` ring using the shared mode-aware `--focus-ring-color`.
- `table`: Full-width collapsed tables with padded, top-aligned cells, bottom
  dividers, and bold headers on a subtle mode-aware background. Apply `.t` to a
  prose ancestor or directly to the table; no cell classes are required.
  Tokens: `--text-table-padding-horizontal`, `--text-table-padding-vertical`,
  `--text-table-header-weight`, and `--text-table-header-background`.
  Wrap wide tables in `.overflow-x` when horizontal scrolling is needed.

### Formatting Utilities:

- `.nobreak`, `.nowrap`, `.wrap`: White-space and word-break control.
- `.break`: `overflow-wrap: break-word`; `.break-anywhere`: `overflow-wrap: anywhere`, also reducing intrinsic minimum width.
- `.pre`, `.pre-lines`: Preserve whitespace or line breaks.
- `.ellipsis`: Truncate text with an ellipsis.
- `.clamp-2`: Clamp text to two lines with hidden overflow and an ellipsis.
- `.upper`, `.lower`, `.cap`: Text transformation.
- `.t-left`, `.t-right`, `.t-center`, `.t-justify`: Text alignment.
- `.sep-path`, `.sep-comma`, `.sep-dash`: Automatically insert separators between children.
- `.parens`, `.brackets`, `.sqbrackets`: Automatically wrap content in delimiters.

### Using

```html
<article class="t">
    <h1>Article Title</h1>
    <p>This is a paragraph with <strong>bold</strong> text and a <a href="#">link</a>.</p>
    
    <div class="sep-path t-s dim">
        <span>Category</span>
        <span>Subcategory</span>
    </div>
</article>

<div class="row g-2 middle">
    <span class="fill ellipsis">This is a very long text that will be truncated...</span>
    <span class="nowrap b">Fixed Price</span>
</div>
```

### API

### The `text` module:

- The default export is a named module object consumed by the CSS renderer; it is not a runtime function.
- `vars.font`: Internal configuration used for font families and baseline sizes.
- `vars.font`: Scale and family configuration for text utilities.
