# Via Color Palette Guide

This guide is the color reference for MongoDB demo apps built with the **Via design system**. All color comes from Via's color tokens (CSS custom properties such as `--via-color-text-primary`), which ship with `@via-ds/components/index.css` (already imported in `src/app/globals.css`). Never hard-code hex or `rgb()` values, and never import a JavaScript palette object.

## Design Principles

- **Pick by role, not by hue.** Use `--via-color-text-error`, not "red". A semantic token states what the color means, and Via keeps its contrast correct.
- **Semantic tokens follow the color scheme.** Each one is defined with `light-dark()`, so it switches automatically with `ViaProvider`'s `colorScheme`. Primitive scales (`--via-color-green-500`) do not, so use them only when no semantic token fits.
- **Let components own their colors.** `Button`, `Badge`, `Banner`, and `Callout` set their colors through `variant`. Don't override their backgrounds; pick the right variant.
- **Status needs more than color.** Pair state colors with an icon or text (e.g. `Badge showIcon`), so meaning survives for color-blind users.

## Using Tokens

Reference tokens with `var(...)` in inline styles, CSS modules, or Tailwind arbitrary values. Use Tailwind for layout and spacing, and tokens for color.

```jsx
import { Body } from "@via-ds/components/typography";

export default function UsingTokensExample() {
  return (
    <div className="flex flex-col gap-2">
      <div
        className="rounded-lg p-4"
        style={{
          backgroundColor: "var(--via-color-background-info)",
          border: "1px solid var(--via-color-border-oninfo)",
        }}
      >
        <Body style={{ color: "var(--via-color-text-oninfo)" }}>
          Information message
        </Body>
      </div>
      <p className="text-[var(--via-color-text-secondary)]">
        Tailwind arbitrary value with a Via token
      </p>
    </div>
  );
}
```

For libraries that need concrete values instead of CSS variables (chart libraries, canvas, SVG export), read them from `@via-ds/tokens`. Each entry carries a `$value` and a `$description`:

```js
import tokens from "@via-ds/tokens";

const lightTextPrimary = tokens.color.light.text.primary.$value;
const seriesBlue = tokens.color.blue["400"].$value;
```

## Semantic Color Tokens

### Text

- `--via-color-text-primary` — main body copy and headings (also the default inherited color)
- `--via-color-text-secondary` — supporting text with less emphasis; never for main content
- `--via-color-text-placeholder` — placeholder content before user input
- `--via-color-text-disabled` — text in unavailable UI
- `--via-color-text-link` — hyperlinks only; not for decorative blue text
- `--via-color-text-brand` — sparing brand emphasis, such as H1/H2; never interactive text or paragraphs
- `--via-color-text-success` / `--via-color-text-warning` / `--via-color-text-info` — state text
- `--via-color-text-error` — feedback after a failed user action (validation, failed submit)
- `--via-color-text-danger` — warns before a destructive action (delete, remove). Don't use it for validation errors
- `--via-color-text-onsuccess` / `--via-color-text-onwarning` / `--via-color-text-onerror` / `--via-color-text-oninfo` — text placed **on** the matching state background
- `--via-color-text-inverse-primary` / `--via-color-text-inverse-secondary` — text on inverse surfaces
- `--via-color-text-ai` — AI features only

### Background

- `--via-color-background-primary` — the page / main app surface
- `--via-color-background-secondary` — nested surfaces, panels, stat grids
- `--via-color-background-elevated` — popovers, menus, overlays
- `--via-color-background-disabled` — unavailable components
- `--via-color-background-success` / `--via-color-background-warning` / `--via-color-background-error` / `--via-color-background-info` — state containers
- `--via-color-background-selected-primary` / `--via-color-background-selected-secondary` — selected rows, options, nav items
- `--via-color-background-current-primary` / `--via-color-background-current-secondary` — the current step, page, or location
- `--via-color-background-inverse-primary` / `--via-color-background-inverse-secondary` — inverse surfaces (pair with inverse text)
- `--via-color-background-ai-gradient-start` / `--via-color-background-ai-gradient-end` — AI gradients, always used together

### Border

- `--via-color-border-primary` / `--via-color-border-secondary` / `--via-color-border-tertiary` — structure from strongest to subtlest. `tertiary` is the usual divider
- `--via-color-border-success` / `--via-color-border-warning` / `--via-color-border-error` / `--via-color-border-info` — state outlines
- `--via-color-border-onsuccess` / `--via-color-border-onwarning` / `--via-color-border-onerror` / `--via-color-border-oninfo` — borders placed on the matching state background
- `--via-color-border-selected` / `--via-color-border-current` — selection and current-location outlines
- `--via-color-border-danger` — destructive choices
- `--via-color-border-focus` — keyboard focus rings only

### Icons

- `--via-color-icon-primary` / `--via-color-icon-secondary` — default and supporting icons
- `--via-color-icon-success` / `--via-color-icon-warning` / `--via-color-icon-error` / `--via-color-icon-info` — state icons
- `--via-color-icon-disabled` — icons in unavailable UI
- `--via-color-icon-selected` — selected items
- `--via-color-icon-brand` — sparing brand moments; not for success or generic icons

Icons render in `currentColor` by default. Set `fill` only when an icon's color must differ from the text around it.

### Accent (Categorical) Colors

Use accent tokens to tell **categories** apart when color carries no status meaning: entity types, search methods, tags. Each hue (`blue`, `green`, `purple`, `red`, `yellow`) has a matching text, background, border, and icon token:

- `--via-color-background-accent-blue` + `--via-color-text-accent-blue` + `--via-color-border-accent-blue` + `--via-color-icon-accent-blue`
- the same four tokens for `green`, `purple`, `red`, and `yellow`
- Neutral: `--via-color-background-accent-neutral-1`, `--via-color-text-accent-neutral-1`, `--via-color-border-accent-neutral-1`, `--via-color-icon-accent-neutral`

For simple colored tags, `Chip` with `variant="blue"` (etc.) already applies these.

## Primitive Scales

Primitive tokens are fixed values that **do not adapt to dark mode**. Use them only for data visualization or illustrations.

- Neutral: `--via-color-neutral-000` (white) through `--via-color-neutral-900`
- Green: `--via-color-green-100` … `--via-color-green-700` (`-500` is the MongoDB brand green)
- Blue: `--via-color-blue-100` … `--via-color-blue-700`
- Red: `--via-color-red-100`, `-200`, `-300`, `-400`, `-600`, `-700`
- Yellow: `--via-color-yellow-100`, `-200`, `-400`, `-600`, `-700`
- Purple: `--via-color-purple-100`, `-200`, `-400`, `-600`, `-700`

Red, yellow, and purple have no `-500` (and yellow and purple have no `-300`). Check `node_modules/@via-ds/tokens/dist/tokens.css` before using a step.

## Common Usage Patterns

### Text Colors

| Purpose | Token |
| --- | --- |
| Primary text | default (inherits `--via-color-text-primary`) |
| Secondary text | `--via-color-text-secondary`, or the `Description` typography component |
| Success text | `--via-color-text-success` |
| Warning text | `--via-color-text-warning` |
| Error text | `--via-color-text-error` |
| Link text | `--via-color-text-link`, or the `Link` component |
| Text on dark/inverse surfaces | `--via-color-text-inverse-primary` |

### Background Colors

| Purpose | Token |
| --- | --- |
| Page | `--via-color-background-primary` |
| Section / stats grid / nested panel | `--via-color-background-secondary` |
| Card | use `Card` (`background="primary"` or `"secondary"`) |
| Success / warning / error / info container | `--via-color-background-success` / `-warning` / `-error` / `-info` |
| Dark header or footer band | `--via-color-background-inverse-primary` |

### Buttons

Don't color buttons by hand. Choose a `Button` `variant`:

- `primary` — the main call to action
- `default` — secondary and cancel actions
- `brand` — MongoDB-branded emphasis
- `tertiary` — low-emphasis text-style actions
- `danger` / `secondaryDanger` — destructive actions
- `ai` — AI features

### Cards & Containers

- Default card: `Card`. Its border, radius, and background come from Via
- Divider inside a container: `1px solid var(--via-color-border-tertiary)`
- Corner radius for custom containers: `var(--via-border-radius-surface)`
- Shadow for custom raised surfaces: `var(--via-shadow-light-01)` (resting) or `var(--via-shadow-light-02)` (raised)
- State container: pair the background, "on" border, and "on" text for one state, e.g. `--via-color-background-success` + `--via-color-border-onsuccess` + `--via-color-text-onsuccess`. Prefer `Banner` or `Callout` when the content is a message

### Risk-Based Levels

Map risk levels onto semantic states, not onto custom shades:

| Level | Score | Badge variant | Text / icon token | Container background |
| --- | --- | --- | --- | --- |
| Critical | 80–100 | `error` | `--via-color-text-error` | `--via-color-background-error` |
| High | 60–79 | `error` | `--via-color-text-error` | `--via-color-background-error` |
| Medium | 40–59 | `warning` | `--via-color-text-warning` | `--via-color-background-warning` |
| Low | 0–39 | `success` | `--via-color-text-success` | `--via-color-background-success` |
| Unknown | — | `status` | `--via-color-text-secondary` | `--via-color-background-secondary` |

To tell Critical apart from High, use the label and score, or a stronger `2px` border in `--via-color-border-error` on the Critical item. Don't invent a darker red.

### Processing States

| State | Background | Border | Text | Indicator |
| --- | --- | --- | --- | --- |
| Active | `--via-color-background-info` | `--via-color-border-info` | `--via-color-text-oninfo` | `ProgressCircle` |
| Completed | `--via-color-background-success` | `--via-color-border-success` | `--via-color-text-onsuccess` | `CheckmarkWithCircle` in `--via-color-icon-success` |
| Pending | transparent | `--via-color-border-tertiary` | `--via-color-text-secondary` | `Clock` in `--via-color-icon-secondary` |

For linear workflows, `Stepper` applies these states for you.

### Real-time Connection States

| State | Background | Border | Badge |
| --- | --- | --- | --- |
| Connected | `--via-color-background-success` | `--via-color-border-onsuccess` | `success` |
| Reconnecting | `--via-color-background-warning` | `--via-color-border-onwarning` | `warning` |
| Disconnected | `--via-color-background-error` | `--via-color-border-onerror` | `error` |

### Event Notifications

Use `Banner` (inline) or `toast` (stacked) and map the change-stream operation to a variant: `insert` → `success`, `update` / `replace` → `info`, `delete` → `warning`, system events → `info`.

## Example Usage

```jsx
import { Card } from "@via-ds/components/card";
import { Badge } from "@via-ds/components/badge";
import { ProgressCircle } from "@via-ds/components/progress-circle";
import { Body, Description, H2, Label } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";

export default function PaletteExample() {
  return (
    <div className="flex flex-col gap-4">
      {/* Secondary text and a success icon */}
      <div className="flex items-center gap-2">
        <Icon glyph="CheckmarkWithCircle" fill="var(--via-color-icon-success)" />
        <Description>Secondary information text</Description>
      </div>

      {/* Score card for a high risk level */}
      <Card
        className="text-center"
        style={{ border: "2px solid var(--via-color-border-error)" }}
      >
        <H2 elementType="p" style={{ color: "var(--via-color-text-error)" }}>
          85
        </H2>
        <Badge variant="error" showIcon>
          High Risk
        </Badge>
      </Card>

      {/* Active processing step */}
      <div
        className="flex items-center gap-2 p-2"
        style={{
          backgroundColor: "var(--via-color-background-info)",
          border: "1px solid var(--via-color-border-info)",
          borderRadius: "var(--via-border-radius-surface)",
        }}
      >
        <ProgressCircle aria-label="Searching" size="small" />
        <Body style={{ color: "var(--via-color-text-oninfo)" }}>
          Processing Atlas Search...
        </Body>
      </div>

      {/* Statistics tile */}
      <div
        className="p-4 text-center"
        style={{
          backgroundColor: "var(--via-color-background-secondary)",
          borderRadius: "var(--via-border-radius-surface)",
        }}
      >
        <H2 elementType="p">156</H2>
        <Label>Total connections</Label>
      </div>
    </div>
  );
}
```

## Application-Specific Color Patterns

### Search Result Highlighting

Search methods are categories, not states, so use accent tokens or `Chip`:

- **Vector / semantic search** — `--via-color-background-accent-purple` + `--via-color-text-accent-purple` (`Chip variant="purple"`)
- **Full-text search** — `--via-color-background-accent-blue` + `--via-color-text-accent-blue` (`Chip variant="blue"`)
- **Hybrid / combined results** — `--via-color-background-accent-green` + `--via-color-text-accent-green` (`Chip variant="green"`)

### Entity / Record Status

Use `Badge`: Active → `success`, Inactive → `status`, Under Review → `warning`, Restricted / Blocked → `error`.

### Network Visualization

Entity and relationship types are categories, so use accent tokens. In a graph library that needs concrete values, read them from `@via-ds/tokens`:

- Individual: accent blue · Business: accent purple · Organization: accent green · Unknown: accent neutral
- Corporate links: accent blue · Household links: accent green · Financial links: accent purple
- Suspicious links are a **warning**, not a category, so use `--via-color-border-error`

### Charts and Visualizations

Charts need hues that stay distinct, so this is where primitive scales belong. A good default series order:

1. `--via-color-blue-400`
2. `--via-color-green-500`
3. `--via-color-purple-400`
4. `--via-color-yellow-400`
5. `--via-color-red-400` (save it for series that mean "bad" or "critical")

Use `--via-color-border-tertiary` for gridlines and `--via-color-text-secondary` for axis labels so the chrome adapts to dark mode.

### Flow Diagram Nodes

| Node | Background | Border | Text |
| --- | --- | --- | --- |
| Processing (active) | `--via-color-background-info` | `--via-color-border-info` | `--via-color-text-oninfo` |
| Processing (completed) | `--via-color-background-success` | `--via-color-border-success` | `--via-color-text-onsuccess` |
| Processing (idle) | `--via-color-background-secondary` | `--via-color-border-secondary` | `--via-color-text-primary` |
| Decision | `--via-color-background-warning` | `--via-color-border-warning` | `--via-color-text-onwarning` |
| Input / output | `--via-color-background-accent-purple` | `--via-color-border-accent-purple` | `--via-color-text-accent-purple` |
| Tool / function | `--via-color-background-accent-blue` | `--via-color-border-accent-blue` | `--via-color-text-accent-blue` |

Use solid token colors rather than gradients; the only gradient Via defines is the AI pair (`--via-color-background-ai-gradient-start` → `--via-color-background-ai-gradient-end`).

For the full token list, see `node_modules/@via-ds/tokens/dist/tokens.css`. For component usage, see [VIA-UI-GUIDE.md](./VIA-UI-GUIDE.md).
