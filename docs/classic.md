# Classic Theme (`classic.js`)

## 1-bit desktop: `.ui-classic`

`.ui-classic` draws any ui.css page in the style of the black-and-white
desktops of the 1980s, redrawn for today's screens: ink on paper, Chicago
type, square frames, hard shadows, striped title bars and round-rect push
buttons, at the same sizes as the other themes and with crisp outline type.
The markup does not change. Remove the class and the regular skin is back.

```html
<html class="ui-classic">
  <head>
    <link rel="stylesheet" href="ui.css" />
    <style>/* the @font-face rule below */</style>
  </head>
  …
</html>
```

It works on any element too: put it on a panel to give one region the look.

| Aspect | What changes |
|---|---|
| Color | Black on white. Every role (primary, accent, success, error, …) and links are black. The theme paints no grays: a gray is a 1-bit pattern, a checkerboard of single pixels. |
| Type | Chicago for the interface (controls, labels, legends, menus, tabs, headings and title bars), as the dialogs of the time were set; Monaco for code where it is installed. Text keeps the library's face. Sizes are the library's: 16px text, 14px controls, the usual heading scale. Chicago has a single weight: bold titles keep it, never a synthesized bold. |
| Metrics | Rows and spacing as dense as `.ui-crisp`: 32px controls (28px compact), snug fields, tabs, menu rows, alerts and table cells, 1em window padding, and the spacing scale at 0.875. Check boxes and radios keep their 16px. |
| Shape | Square corners, except round-rect push buttons. Switches are square unless `.rounded`. |
| Lines | 1px black frames on fields, cards, panels, tabs, menus and dialogs. |
| Depth | No soft shadows: a 1px offset shadow on cards, panels, menus, popovers, toasts, popup selects and dialogs. |
| Buttons | Paper in a black frame, whatever the role. Pressed (`:active`, `.active`), an on `.onoff` and the current page (`.ghost[aria-current]`) invert. The default button (`.default`, or a filled `.primary` or `.accent`) takes a 3px ring 1px outside its frame, except in `.buttons` and `.group`. Hovering changes nothing. |
| Choices | A checked box shows a ✕ from corner to corner, a radio an ink dot. Switches fill with ink when on. Sliders have a square thumb on a framed track. Segmented controls and selected tabs invert. |
| Disabled | Controls are grayed out by a checkerboard mask that clears every other pixel, not by opacity. |
| Windows | A heading that opens the first `header` of a `.card` or `.panel`, or of a `dialog` (directly or in its first child), becomes a 26px title bar across the window's top edge: the title at the control size, stripes either side, a 1px rule below. A row header (`header.row`, a title beside actions) keeps its layout. A titled dialog is a window, with one frame; an untitled dialog is an alert, with the double frame. The page is not dimmed behind either. |
| Menus | Rows invert on hover, keyboard selection and focus, and run from frame to frame unless a padding utility insets them. Separators are dotted. A closed `select` is a popup menu: a hard shadow and a solid ▼. |
| Progress | A 12px bar: a 1px frame, a paper pixel, then the ink fill. A `progress` without a value is the barber pole, diagonal bands that slide (still under `prefers-reduced-motion`). Meters share the frame. |
| Selections | Selected text, the selected name in a property grid and a table row with a checked box invert. |
| Content | Alerts, wells, tags, avatars and media tiles are framed paper. Pills are outlined; `.solid` pills and colored counters invert. Skeletons are a still 50% gray. Images turn grayscale. |
| Scroll bars | 16px bars with a 50% gray track, paper thumbs and an arrow box at each end, where `::-webkit-scrollbar` exists (Chromium, Safari). That includes `.overflow*` areas, unless an `.sb-*` utility asks for thin bars. Firefox gets black on white. |
| Motion | Transitions and animations take 1ms: the screen redraws at once, and `transitionend` still fires. |

`.ui-classic` composes with `.light` / `.dark`. Under `.dark` it is inverse
video: white on black, with presses, rings and patterns in white.

## Fonts

ui.css ships no font files: the theme names the faces, the page loads them.
The interface face is ChicagoFLF, an outline Chicago by Robin Casady, in the
public domain:

```css
@font-face {
  font-family: "ChicagoFLF";
  src: url("https://cdn.jsdelivr.net/gh/sakofchit/system.css@c95b95428021361eaa411ccb08fa3b1050cc606d/fonts/ChicagoFLF.woff2") format("woff2");
  size-adjust: 95%;
  font-display: swap;
}
```

The file is in the [system.css](https://github.com/sakofchit/system.css)
repository (`fonts/`); the URL above pins a commit through jsDelivr. Copy the
file next to your stylesheet to serve it yourself. At `size-adjust: 95%` its
capitals and lowercase stand as tall as the library's face at the same size,
so a page keeps its proportions when the theme switches; Chicago still sets
a little wider.

Without ChicagoFLF, the interface stack tries Chicago and Charcoal, where an
older system has them installed, then ends on the library's own face
(`--font-sans`): the 1-bit chrome stays, with today's type. Code falls back
from Monaco (on macOS) to `--font-mono`.

## The desktop

`.desktop` paints a 50% gray region for windows to sit on:

```html
<main class="desktop p-8">
  <article class="card">…</article>
</main>
```

Outside `.ui-classic` it has no style. Keep text in cards: text directly on
the pattern is hard to read.

## How it works

- **Tokens first.** The theme sets the poles to `#000` / `#fff`, every role's
  `-light` / `-dark` pair, the radii, border opacities, elevations, faces,
  row metrics and motion, and turns the density dial to the `.ui-crisp`
  value (it reads them from `VARIANTS.crisp`). The library's own recipes then
  paint most components in black and white.
- **Rules where tokens stop.** Some looks are fixed in the components (the
  dialog shadow, popover corners, menu highlights) or are shapes no token
  describes (the ✕, the default ring, title bars, patterns). A short list of
  scoped rules draws those.
- **Patterns.** Grays are conic gradients on a 2px tile in
  `--color-surface-text` and `--color-surface`, so they follow cards and dark
  mode. The disabled mask is the same checkerboard.
- **Title bars.** The bar is the heading itself, pulled out to the window's
  edges by the window's padding. That padding is a registered custom
  property (`@property --classic-window-padding`, a `<length>`), set on each
  window from `--card-padding` or `--dialog-padding`. Registered, it computes
  to pixels on the window, so a title set at another size (a `.h4`, say)
  still pulls out by exactly the window's padding.
- **Cascade.** The theme has its own layer after the sketch theme and before
  the utilities. It outranks component chrome without specificity tricks, and
  utilities (`.abs`, `.bd-*`, `.bg-*`) still win. A few declarations are
  important on purpose, which outranks the utilities: the title bar's pull to
  the window edges and its size (titles often carry `.m-0` and `.h*`), and the
  classic scroll bar on `.overflow*` areas.
- **Subtree use.** The page roles, the mode channels, the spacing scales and
  the composites `:root` resolves once (`--border-color`,
  `--border-color-strong`, `--control-font-family`) are re-declared on
  `.ui-classic`, so a subtree gets the full theme, not only `<html>`.

## Limits

- The roles all become black, so success, warning and error read through
  their icons and wording. A `.danger` button looks like any other button.
- Utilities keep their meaning: `.bg-*`, `.tx-*`, `.dim` and the translucent
  modifiers still paint colors and grays. Color swatches keep their colors.
- Placeholders are a 55% tint of the text, so they never read as values.
- The micro tier keeps its washes of the current color, which read as grays.
- `.sb-thin` / `.sb-thinner` areas keep their thin scroll bars.
- Title bars only form on the structures above: a title nested deeper in a
  window keeps its stripes off. A window padded by a `.p-*` utility instead
  of its token pulls its title by the token, not the utility.
- ChicagoFLF covers Latin-1; other characters (`⌘`, arrows, most symbols)
  come from the fallback faces.
- The disabled mask clips what a control draws outside its box, such as the
  default button's ring. On a checked box it keeps one stroke of the ✕ and
  clears the other, since each diagonal runs along one color of the
  checkerboard.
- The patterns are drawn in CSS pixels: at fractional zoom levels they can
  shimmer.
- A `.ui-classic` subtree inside a `.dark` ancestor, with a `.light` element
  between them, resolves as dark. Put a mode class on the `.ui-classic`
  element itself to pin it.
