# Components Module (`components.js`)

## CSS-first component primitives

`components.js` styles semantic HTML and small compositional primitives. It does
not ship a JavaScript runtime: native browser behavior remains native, while
application-owned widgets keep their lifecycle and focus management in the
application.

## Components

- Alerts: add `.alert` for styling and `role="alert"` for assistive technology, with `.success`, `.warning`, `.danger`, and `.error` variants. Regular alerts have a faint semantic background wash (neutral for a plain alert); add `.ghost` (or `.outline`) for an outlined, unfilled alert, combinable with a color (for example `.ghost.danger`). Padding and radius are em-based (`--alert-padding`, `--alert-border-radius`). A leading `<strong>` renders as the title and a leading `svg`/`iconify-icon` as an icon. Semantic alert text, form `.error` text, and danger menu labels mix the semantic color toward the text pole in srgb, so the hue is preserved while the label meets AA on its tint in both modes.
- Avatars: add `.avatar`; use `.avatars` for an overlapping group.
- Attachments: add `.attachment` around `.media`, `.content` (`.title` / `.description`), and `.actions` (`.action`). Use `data-state="idle|uploading|processing|error|done"`, `.vertical`, and `.small` / `.smaller`.
- Content: `.card`, `.panel`, `.pill`, `.badge`, `.count`, `.status`.
- Cards and panels are raised: they paint `--color-raised` (white over the paper page in light mode, a lifted ink in dark mode), carry a resting `--card-shadow` (`--elevation-1`) and the soft container hairline, and use `--radius-large` and `1.25em` padding. They re-point `--color-surface` to the raised color, so muted text, fields and selected tabs inside a card resolve against the card.
- Divider: use `.divider` between resizable side-by-side panels. Add `.horizontal` or `aria-orientation="horizontal"` between stacked panels. Add a `.handle` child for the centered, 5px-wide rounded grip; application code supplies the resize behavior and separator keyboard interaction.
- Pills and badges use the background color channel, so `.bg-*` color, tint, blend, and opacity modifiers apply to them. A bare pill is a quiet neutral chip; a semantic pill (`.pill.success`) is tinted: a soft wash of the color with a hairline ring and a label mixed toward the text pole (AA in both modes). Add `.solid` for the filled look with a `contrast-color()` label, `.outline` for an edge only, or `.soft` for a light neutral chip. `.badge` is a pill-shaped text chip; add `.count` (or use `.count` alone) for a circular number counter whose size is `--badge-size`; counters stay solid so notification badges remain loud.
- Disclosure: `details.accordion`, `details.section`, `details.tree`. Bodies animate through `details::details-content`: height and content-visibility transition smoothly where `interpolate-size` is supported (instant open/close elsewhere), and div-based `.accordion` panels use a `grid-template-rows` transition. All disclosure motion collapses under `prefers-reduced-motion`.
- Disclosure markers: the accordion uses a `›` chevron in a fixed square glyph box centered on both axes, so it rotates about its own visual center and points down when open. Size it with `--accordion-marker-size` / `--accordion-marker-font-size`, and move the pivot with `.origin-*` or `--motion-origin-x` / `--motion-origin-y` (an unset axis stays centered). The `.section` marker is a border-drawn chevron on the same origin channels; set `--section-marker-size` and `--section-marker-stroke` to adjust it, and `--section-summary-gap` for summary spacing.
- Native surfaces: `dialog` and `[popover]` receive surface and backdrop styling. Closed dialogs remain hidden when display utilities are applied; `.dialog-in` / `.dialog-out` animate the native backdrop with the dialog.
- Feedback: native `meter` (and `progress`), `.skeleton.line`, `.skeleton.box`, and `[aria-busy="true"].loading`; add semantic color classes to value bars.
- Composition: `.buttons`, `.pagination`, `.toast`, and `.toasts`. Toasts are compact (0.875em, sized to content, em padding/radius); the shared `.small` / `.large` text sizes scale the whole toast, or tune `--toast-padding` and `--toast-radius`. An `.outline` action inside a toast uses the soft decorative edge.
- Pagination: apply `.pagination` to a `nav` or list. Links and buttons are styled as joined items; use `aria-current="page"` for the current page.
- Tabs: bare `.tabs .tab` is the underline strip (a hairline rule under muted inactive tabs and a 2px indicator, `--tab-indicator`, under the active one; `.tabs.outline` is an alias). Use `.tabs.boxed` for the classic bordered tab strip joined to the content below, `.tabs.group .tab` for the filled, rounded presentation, or `.tabs.bar` for a joined, bordered horizontal bar whose active tab is filled with the accent (like a checked `.selector`). Add `.wrap` to let them wrap when they exceed the parent width. Add `.compact` to the tab bar or an individual tab for reduced padding, `.tabs.compacted` for a full-width bar whose tabs stay min-content, or `.tabs.vertical` to stack tabs (on the underline strip, the rule and active indicator are on the right by default; add `.left` or `.right` to choose the side, and `.top` or `.bottom` for placement). A semantic color on the tab bar or an individual tab drives `.tabs.bar`'s active fill and the underline strip's active text color. Tabs use the 14px control type size. Tabs use the background color channel, so `.bg-*` modifiers apply. Inactive tab labels mix the neutral role toward the text role so every presentation meets AA in both modes. Retain `role="tablist"` and `role="tab"` for semantics.
- Popover menu items: add `.compact` to an action item or its `menu` to reduce menu-row padding. Items with `role="menuitemcheckbox"` or `role="menuitemradio"` reserve a leading slot and show a check mark when `aria-checked="true"`.
- Tooltip: add `data-tooltip` (or `.tooltip`) with authored text; the bubble (`::after`) and CSS-triangle arrow (`::before`) share the `--accent` channel so they always match. Top is the default placement; add `.bottom`, `.left`, or `.right` to move the pair and flip the triangle. Semantic color classes (`.primary`, `.success`, `.danger`, …) drive the fill with a `contrast-color()` label; add `.small` / `.large` for sizes, `.compact` for tighter padding, and `.squared` for sharp corners (`.square` also works on a tooltip bubble, but on a text host it collides with the layout `.square` shape helper, so prefer `.squared`). Add `.outline` for a surface bubble with an accent edge — the arrow switches from a border triangle (which cannot be hollow) to a square rotated 45 degrees, centered on the bubble edge, whose two outward borders continue the edge on every placement. Tune with `--tooltip-color`, `--tooltip-font-size(-small/-large)`, `--tooltip-padding(-compact)`, `--tooltip-radius`, `--tooltip-max-width`, `--tooltip-arrow`, and `--tooltip-gap`. Unlike Oat, ui.css does not transform `title` attributes with JavaScript.

## Native behavior

Use the platform API or application code to control dynamic state:

- `<details>` supplies disclosure keyboard behavior.
- `<dialog>` can use declarative commands where supported or `showModal()` / `close()`.
- `[popover]` can use `popovertarget` and `popovertargetaction`.
- Toast placement, dismissal, and queueing are intentionally application-owned.

See `examples/components.html` for complete, accessible markup examples.
