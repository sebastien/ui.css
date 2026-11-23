# Sketch Theme (`sketch.js`)

## Wireframes: `.ui-sketch`

`.ui-sketch` turns any ui.css page into a hand-drawn wireframe, so you can
review a layout and its flows before applying the real skin. The markup does
not change. Remove the class and the real skin is back.

```html
<html class="ui-sketch">
  <head>
    <link rel="stylesheet" href="ui.css" />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Balsamiq+Sans:wght@400;700&display=swap" />
  </head>
  …
</html>
```

It works on any element too: put it on a panel to mark one region of a
finished page as "still a mockup".

| Aspect | What changes |
|---|---|
| Type | Text, headings and controls use a handwritten stack: `"Balsamiq Sans", "Patrick Hand", "Comic Neue", "Comic Sans MS", "Chalkboard SE", cursive`. Headings are 700, because handwritten faces ship regular and bold only. Code stays monospace. |
| Lines | Hand-drawn outlines: smooth vector strokes that drift along each edge. Four variants rotate by sibling position, so neighbours never match. Labels and content are never distorted. |
| Shape | Every outlined box takes an 8px corner. |
| Depth | Outlined surfaces are flat. Floating surfaces (menus, popovers) take a hard offset "marker" stroke instead of a soft shadow. |
| Color | Grayscale. Secondary, tertiary, success, info, warning and error each map to a distinct gray. Primary, accent and links keep the blue, so the one call to action still stands out. |
| Tabs | Bar and boxed tabs are drawn as individual boxes whose lines overlap where they meet. A group is an outlined track with the selected tab outlined in it. Underline tabs keep their indicator. |
| Toolbars | Inside `[role=toolbar]`, ghost and on/off actions are outlined like buttons. |
| Focus | Dashed focus outline. |
| Images | `img` and `.placeholder` draw as the wireframe crossed box. The image itself is hidden; `alt` stays. |
| Skeletons | Still, hatched blocks instead of a shimmer. |

`.ui-sketch` composes with `.light` / `.dark`. Each gray is paired per mode:
fills clear the 3:1 non-text floor and text grays clear AA on their page.

## Fonts

ui.css ships no font files. Without the webfont link, the stack falls back to
Patrick Hand, Comic Neue or Comic Sans when installed, then to the system
`cursive`. Balsamiq Sans is open source (SIL OFL); you can also self-host it.

## Placeholders

Use `.placeholder` for any block that stands for content you don't have yet
(a chart, a map, a video):

```html
<div class="placeholder" style="height: 12rem"></div>
```

It is 4em tall by default. Outside `.ui-sketch` it has no style.

## How the outlines work

The strokes are vector paths generated at build time and applied as CSS
masks. They stay smooth at any pixel density and need no markup or inline
`<svg>`. An SVG displacement filter was tried first: it can only shift pixels
by whole pixels, so edges came out torn rather than drawn.

- **Nine-slice masks.** An outline is eight mask layers: four edges stretched
  along the box and four fixed corners.
  - Each edge is a ribbon of constant thickness. Its centre line drifts
    inward along a smooth curve (a few sine terms, zero at both ends), so the
    edges always meet the corner arcs.
  - The curves come from a seeded generator, so the stylesheet is identical
    on every build.
- **Boxes** (buttons, cards, panels, alerts, toasts, lists, sections,
  dialogs, composite `.input` fields, tabs) draw on a `::before` behind
  their content:
  - The host keeps its computed border color but paints no border (a
    transparent `border-image`), and its fill stops at the padding box.
  - The `::before` inherits that border color, and the fill for solid
    buttons whose border is transparent. It shows them only through the
    hand-drawn ring, which always covers the straight edge of the fill.
  - Semantic colors, hover and focus states still come from the component's
    own tokens.
- **Native fields** (`input`, `select`, `textarea`) cannot have a
  `::before`. They are masked to the hand-drawn silhouette over a 3px
  border, which reads as a marker line.
- **Cascade.** The theme has its own cascade layer between the micro tier and
  the utilities. It outranks component chrome without specificity tricks,
  and utilities (`.abs`, `.bd-*`, `.bg-*`) still win.
- **Subtree use.** The mode channels and the composites `:root` resolves once
  (`--border-color`, `--shadow-color`, `--font-family`,
  `--control-font-family`) are re-declared on `.ui-sketch`. A subtree gets
  the full theme, not only `<html>`.

The geometry lives in `OUTLINE` in `src/css/sketch.js`. The build fails if a
change would let the line leave its band or uncover the fill edge.

## Limits

- Chips (pills, badges, counters), checkboxes, radios, switches, ranges and
  the micro tier keep their own crisp shapes: they are too small to read a
  wobble.
- Underline tabs keep a straight rule: the indicator uses the tab's
  `::after`.
- Masks clip what a field draws outside its box. Fields show focus through
  their border color, not an outer halo.
- Floating menus and popovers are not outlined (their content scrolls inside
  the box). They keep a straight edge with a marker shadow.
- A `.ui-sketch` subtree inside a `.dark` ancestor, with a `.light` element
  between them, resolves its roles as dark. Put a mode class on the
  `.ui-sketch` element itself to pin it.
