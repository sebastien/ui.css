# Variants Module (`variants.js`)

## Character presets: `.ui-crisp`, `.ui-soft`, `.ui-editorial`

The defaults are meant to look finished with no class at all. Variants are for
when a project wants a different character, not a fix for the default.

Each variant is a block of token values on a class. It sets dials only:

- shape (`--radius`)
- density (`--density`, control heights)
- elevation (`--card-shadow`, `--control-shadow`, container border softness)
- heading type (`--font-heading-family`, `--heading-*`)

It adds no selectors and never sets per-mode colors, so every variant composes
with `.light` / `.dark` and with any color theme. Variants live in their own
cascade layer right above `tokens`, so utilities and component overrides still
win.

| Variant | Radius | Density | Elevation | Headings |
|---|---|---|---|---|
| default | 6px | 1 | hairline edge + `--elevation-1` | system sans, 600, tight |
| `.ui-crisp` | 2px | 0.875, 32px controls | full hairlines, no shadows | system sans, normal tracking |
| `.ui-soft` | 12px | 1.125 | borderless cards on `--elevation-3`, softer hairlines | system sans |
| `.ui-editorial` | 4px | 1 | full hairlines, no shadows | serif, larger h1–h3, roomier prose |

## Using

Put the class on `<html>` to theme the page, or on any element to theme a
subtree:

```html
<html class="ui-soft">
  …
  <aside class="ui-crisp">dense inspector panel</aside>
</html>
```

Combine a variant with your own accent and neutral colors to give a project
its identity:

```css
:root {
  --color-primary-light: #7c3aed;
  --color-primary-dark: #a78bfa;
}
```

## Why variants re-declare derived tokens

Custom properties resolve where they are declared. `--control-border-radius:
var(--radius)` is declared on `:root`, so a `--radius` set on a subtree would
not reach it. Each variant therefore re-declares every token derived from the
dials (spacing scales, radius rungs and component radii) through
`derivedTokens()` in `tokens.js`. `tests/variants.test.js` checks that these
re-declarations match `:root` exactly. It also checks that every dial a variant
sets exists as a root token and that no variant sets a `--color-*` token.

## Spacing on a subtree: `.ui-spacing`

A subtree that sets its own spacing dials in a rule of its own (a compact
panel's `--scaling-pad`, `--scaling-margin`, `--scaling-gap`) takes
`.ui-spacing`: it re-declares the spacing scales (`--pad-*`, `--margin-*`,
`--gap-*`) there, so that they follow those dials. It re-declares nothing
else, unlike a variant, so that a theme's own dials and radii at `:root`
still hold in it. Set the `--scaling-*` dials, not `--density`, which they
read only at `:root`. Without dials of its own, it changes nothing.

```html
<aside class="ui-spacing" style="--scaling-pad: 0.65; --scaling-gap: 0.7">…</aside>
```

## Adding a variant

Add an entry to `VARIANTS` in `src/css/variants.js` with dial values only. If a
new dial is derived (it references another token), add it to `derivedTokens()`
so subtree use keeps working.

## Wireframes

For a hand-drawn mockup look (handwritten type, wobbly edges, grayscale) use
`.ui-sketch`. It is a theme rather than a variant, because it sets colors and
adds selectors; see `docs/sketch.md`.

## 1-bit desktop

For a black-and-white desktop look (square frames, hard shadows, round-rect
push buttons, Chicago-style type) use `.ui-classic`. Like `.ui-sketch`, it is
a theme rather than a variant; see `docs/classic.md`.
