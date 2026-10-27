# Via UI Components Guide

This guide is a practical reference for building MongoDB demo apps with the **Via design system** (`@via-ds/components`, `@via-ds/icons`, `@via-ds/tokens`). It covers the components you reach for most often, with copy-pasteable examples. All styling flows through Via's `--via-*` design tokens; for the full color reference see [`PALETTE-GUIDE.md`](./PALETTE-GUIDE.md).

## Setup

Install the Via packages:

```bash
npm install @via-ds/components @via-ds/icons @via-ds/tokens
```

Import the global stylesheet once in your CSS entry point (e.g. `src/app/globals.css`). It bundles the component styles and every `--via-*` token:

```css
@import "@via-ds/components/index.css";
```

Wrap your app in `ViaProvider` from `@via-ds/components/provider`. It supplies theming, density, and internationalization to every Via component below it. Pass an explicit `colorScheme` when the page background is fixed, so components don't follow the OS `prefers-color-scheme` and render with unreadable contrast:

```jsx
import { ViaProvider } from "@via-ds/components/provider";

export default function ViaProviderExample() {
  return (
    <ViaProvider colorScheme="light">
      <main>App content</main>
    </ViaProvider>
  );
}
```

Components can be imported two ways:

- **Subpath** (preferred — pulls in only what you use): `import { Button } from "@via-ds/components/button";`
- **Root barrel**: `import { Button, Card } from "@via-ds/components";`

Icons live in a separate package: `import { Icon, Plus } from "@via-ds/icons";`

## Table of Contents

- [Core Components](#core-components)
- [Typography](#typography)
- [Containers & Layout](#containers--layout)
- [Inputs & Forms](#inputs--forms)
- [Navigation & Tabs](#navigation--tabs)
- [Data Display](#data-display)
- [Feedback & Indicators](#feedback--indicators)
- [Color System](#color-system)
- [Spacing](#spacing)
- [Advanced UI Patterns](#advanced-ui-patterns)
- [Additional Resources](#additional-resources)

## Core Components

### Button

`Button` renders an action that doesn't navigate (use `LinkButton` for links). `variant` selects the emphasis — `primary`, `default` (when omitted), `brand`, `danger`, `primaryOutline`, `secondaryDanger`, `tertiary`, or `ai`. Use `onPress` rather than `onClick`, and `isDisabled` rather than `disabled`. Icons are passed as children.

```jsx
import { Button } from "@via-ds/components/button";
import { Icon } from "@via-ds/icons";

export default function ButtonExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button variant="primary" onPress={() => {}}>Submit</Button>
      <Button onPress={() => {}}>Cancel</Button>
      <Button variant="brand">
        <Icon glyph="Plus" />
        Add New
      </Button>
      <Button variant="danger" isDisabled>Delete</Button>
    </div>
  );
}
```

### Icon

Icons come from `@via-ds/icons`. Render any of the 188 glyphs by name with `<Icon glyph="..." />`, or import a glyph component directly. `size` accepts `small` | `medium` | `large` | `xlarge` (or a pixel number), and `fill` overrides the default `currentColor`. Use the icon color tokens (such as `--via-color-icon-primary` and `--via-color-icon-success`) for color.

```jsx
import { Icon, Bell, CheckmarkWithCircle } from "@via-ds/icons";

export default function IconExample() {
  return (
    <div className="flex items-center gap-2">
      <Icon glyph="Bell" />
      <Icon glyph="Warning" size="large" />
      <Bell />
      <CheckmarkWithCircle fill="var(--via-color-icon-success)" />
    </div>
  );
}
```

### Icon-only Button

Via has no separate `IconButton` component; an icon-only action is a `Button` whose single child is an `Icon`. Always pass an `aria-label`, since there is no visible text. Icon-only buttons render square and inherit the button's `size`.

```jsx
import { Button } from "@via-ds/components/button";
import { Icon } from "@via-ds/icons";

export default function IconOnlyButtonExample() {
  return (
    <Button aria-label="Refresh data" onPress={() => {}}>
      <Icon glyph="Refresh" />
    </Button>
  );
}
```

## Typography

Typography comes from `@via-ds/components/typography`. Use the sugar aliases for common cases — `H1`–`H6`, `Body`, `Description`, `Disclaimer`, `InlineCode`, `InlineKeyCode`, `Code` — or the lower-level `Text` with a `textStyle`. `Body` and the code styles also accept `size` (`medium` | `large`). `Subtitle` and `Error` are deprecated: use `H4` for subtitles and `Body` with `var(--via-color-text-error)` for error text (`ErrorText` still works for now).

```jsx
import {
  H1, H2, H3, Body, Description, Disclaimer, ErrorText,
  InlineCode, InlineKeyCode, Label, Link,
} from "@via-ds/components/typography";

export default function TypographyExample() {
  return (
    <div className="flex flex-col gap-2">
      <H1>Main heading</H1>
      <H2>Section heading</H2>
      <H3>Subsection heading</H3>
      <Body>Standard body copy.</Body>
      <Body size="large">Larger body copy.</Body>
      <Description>Supporting description text.</Description>
      <Disclaimer>Fine-print disclaimer.</Disclaimer>
      <ErrorText>This field is required.</ErrorText>
      <InlineCode>npm install</InlineCode>
      <InlineKeyCode>Cmd + K</InlineKeyCode>
      <Label htmlFor="name">Name</Label>
      <Link href="/" linkStyle="back">Back to Home</Link>
    </div>
  );
}
```

## Containers & Layout

Layout primitives for grouping and separating content.

### Card

`Card` is a container with a background and border whose colors adapt to the active `colorScheme`. Use `background="secondary"` to lift a card off a primary page surface, and `density="compact"` for reduced padding in dense layouts. Layout inside the card is plain markup plus Tailwind; colors use Via tokens.

```jsx
import { Card } from "@via-ds/components/card";
import { H3, Body, Description } from "@via-ds/components/typography";

export default function CardExample() {
  return (
    <Card background="secondary" density="compact">
      <div
        className="border-b pb-2"
        style={{ borderColor: "var(--via-color-border-primary)" }}
      >
        <H3>Card Header</H3>
      </div>
      <div className="pt-2">
        <Body>Card content</Body>
        <Description>Supporting detail for this card.</Description>
      </div>
    </Card>
  );
}
```

### ExpandableCard

Via has no `ExpandableCard`; use `Disclosure` for a single collapsible section, or `Accordion` to group items where opening one closes the others. The trigger is a `DisclosureHeader` holding `<Text slot="title">` (plus an optional `<Text slot="description">`), and the content goes in a `DisclosurePanel`. Use `defaultExpanded` for the initial state, or `isExpanded` / `onExpandedChange` to control it.

```jsx
import {
  Disclosure,
  DisclosureHeader,
  DisclosurePanel,
} from "@via-ds/components/disclosure";
import { Text, Code } from "@via-ds/components/typography";

export default function ExpandableCardExample() {
  return (
    <Disclosure defaultExpanded={false}>
      <DisclosureHeader>
        <Text slot="title">MongoDB Document</Text>
        <Text slot="description">Raw JSON stored in the collection</Text>
      </DisclosureHeader>
      <DisclosurePanel>
        <Code>{'{ "name": "Ada", "role": "engineer" }'}</Code>
      </DisclosurePanel>
    </Disclosure>
  );
}
```

### Popover

Via's popover is a two-part API: `PopoverRoot` wraps a trigger element and the floating `Popover`, which must be its sibling. `PopoverRoot` takes a `triggerType` (e.g. `"dialog"`); the trigger is the first interactive child, typically a `Button`.

```jsx
import { Popover, PopoverRoot } from "@via-ds/components/popover";
import { Button } from "@via-ds/components/button";
import { Body } from "@via-ds/components/typography";

export default function PopoverExample() {
  return (
    <PopoverRoot triggerType="dialog">
      <Button>Open popover</Button>
      <Popover>
        <Body>Popover content</Body>
      </Popover>
    </PopoverRoot>
  );
}
```

## Inputs & Forms

Via form fields are built on React Aria. They take `label`, `description`, and `errorMessage` directly, and mark state with `isRequired`, `isDisabled`, `isReadOnly`, and `isInvalid`. `onChange` receives the **value**, not a DOM event. Every field also accepts `size` (`small` | `medium` | `large`).

### TextInput

Via calls this `TextField`. `type` accepts `text`, `password`, `email`, `tel`, or `url`. Use `NumberField` for numbers and `SearchField` for search boxes. Set `isInvalid` together with `errorMessage` to show a validation error.

```jsx
import { useState } from "react";
import { TextField } from "@via-ds/components/text-field";
import { NumberField } from "@via-ds/components/number-field";

export default function TextInputExample() {
  const [username, setUsername] = useState("");

  return (
    <div className="flex flex-col gap-4">
      <TextField
        label="Username"
        placeholder="Enter username"
        value={username}
        onChange={setUsername}
        isRequired
      />
      <TextField label="Password" type="password" />
      <TextField
        label="Email"
        type="email"
        isInvalid
        errorMessage="Enter a valid email address"
      />
      <NumberField label="Threshold" minValue={0} maxValue={1} step={0.01} />
      <TextField label="Small field" size="small" />
    </div>
  );
}
```

### TextArea

`TextArea` takes the same field props as `TextField`, with `onChange` receiving the string value.

```jsx
import { useState } from "react";
import { TextArea } from "@via-ds/components/text-area";

export default function TextAreaExample() {
  const [description, setDescription] = useState("");

  return (
    <div className="flex flex-col gap-4">
      <TextArea
        label="Description"
        placeholder="Enter description..."
        value={description}
        onChange={setDescription}
      />
      <TextArea
        label="Notes"
        isRequired
        isInvalid
        errorMessage="Notes field is required"
      />
    </div>
  );
}
```

### Select

`Select` takes `SelectItem` children, each with an `id` that becomes its value. Control it with `value` / `onChange` (the older `selectedKey` / `onSelectionChange` props are deprecated). Pass `selectionMode="multiple"` for multi-select; `value` is then an array of ids. Group options with `SelectSection`.

```jsx
import { useState } from "react";
import { Select, SelectItem } from "@via-ds/components/select";

const customers = [
  { id: "c1", name: "Ada Lovelace" },
  { id: "c2", name: "Grace Hopper" },
];

export default function SelectExample() {
  const [customer, setCustomer] = useState(null);
  const [categories, setCategories] = useState([]);

  return (
    <div className="flex flex-col gap-4">
      <Select
        label="Customer"
        placeholder="Select a customer"
        value={customer}
        onChange={setCustomer}
      >
        {customers.map((c) => (
          <SelectItem key={c.id} id={c.id}>
            {c.name}
          </SelectItem>
        ))}
      </Select>
      <Select
        label="Categories"
        placeholder="Select categories"
        selectionMode="multiple"
        value={categories}
        onChange={setCategories}
      >
        <SelectItem id="retail">Retail</SelectItem>
        <SelectItem id="banking">Banking</SelectItem>
        <SelectItem id="insurance">Insurance</SelectItem>
      </Select>
    </div>
  );
}
```

### Toggle

Via calls this `Switch`. The label goes in as children; `isSelected` / `onChange` control it, and `onChange` receives a boolean. `size` is `small` or `medium` (there is no `large`).

```jsx
import { useState } from "react";
import { Switch } from "@via-ds/components/switch";

export default function ToggleExample() {
  const [enabled, setEnabled] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Switch isSelected={enabled} onChange={setEnabled}>
        Enable feature
      </Switch>
      <Switch size="small" isDisabled>
        Unavailable feature
      </Switch>
    </div>
  );
}
```

### RadioGroup

`RadioGroup` takes a `label` and `Radio` children. `onChange` receives the selected `value`. Use `orientation="horizontal"` for a row, and disable a single option with `isDisabled`.

```jsx
import { useState } from "react";
import { RadioGroup, Radio } from "@via-ds/components/radio-group";

export default function RadioGroupExample() {
  const [option, setOption] = useState("option1");

  return (
    <RadioGroup label="Options" value={option} onChange={setOption}>
      <Radio value="option1">Option 1</Radio>
      <Radio value="option2">Option 2</Radio>
      <Radio value="option3" isDisabled>
        Option 3 (Disabled)
      </Radio>
    </RadioGroup>
  );
}
```

### RadioBoxGroup

Via calls this `SelectionBoxGroup`: large, card-like choices. A plain `Text` child is the box label, and a `Text slot="description"` adds supporting copy. The value is always a `string[]`, even in the default `selectionMode="single"`; use `selectionMode="multiple"` for checkbox behavior.

```jsx
import { useState } from "react";
import {
  SelectionBoxGroup,
  SelectionBox,
} from "@via-ds/components/selection-box-group";
import { Text } from "@via-ds/components/typography";

export default function RadioBoxGroupExample() {
  const [scenario, setScenario] = useState(["normal"]);

  return (
    <SelectionBoxGroup
      label="Scenario"
      value={scenario}
      onChange={setScenario}
      alignment="left"
    >
      <SelectionBox value="normal">
        <Text>Normal Transaction</Text>
        <Text slot="description">Standard transaction within expected patterns</Text>
      </SelectionBox>
      <SelectionBox value="anomaly">
        <Text>Anomalous Transaction</Text>
        <Text slot="description">Transaction outside normal patterns</Text>
      </SelectionBox>
    </SelectionBoxGroup>
  );
}
```

## Navigation & Tabs

### Tabs

Via's `Tabs` keeps tab triggers and their content apart. `TabList` holds the `Tab` triggers, `TabPanels` holds the `TabPanel` content, and each `Tab` is matched to its `TabPanel` by the same React `key`. Control the selection with `selectedKey` / `onSelectionChange`, or leave it uncontrolled with `defaultSelectedKey`. Keys come back as **strings**, so use string keys (not array indexes) for state.

```jsx
import { useState } from "react";
import {
  Tabs,
  TabList,
  Tab,
  TabPanels,
  TabPanel,
} from "@via-ds/components/tabs";
import { Card } from "@via-ds/components/card";
import { Body } from "@via-ds/components/typography";

const tabs = [
  { id: "overview", label: "Overview" },
  { id: "details", label: "Details" },
  { id: "history", label: "History" },
];

export default function TabsExample() {
  const [activeTab, setActiveTab] = useState("overview");

  return (
    <Tabs
      aria-label="Content tabs"
      selectedKey={activeTab}
      onSelectionChange={(key) => setActiveTab(String(key))}
    >
      <TabList>
        {tabs.map((t) => (
          <Tab key={t.id}>{t.label}</Tab>
        ))}
      </TabList>
      <TabPanels>
        {tabs.map((t) => (
          <TabPanel key={t.id}>
            <Card className="mt-4">
              <Body>{t.label} content</Body>
            </Card>
          </TabPanel>
        ))}
      </TabPanels>
    </Tabs>
  );
}
```

### Menu

A menu is `MenuRoot` → trigger `Button` → `MenuPopover` → `Menu` → `MenuItem`. Handle presses with `onAction` on the `Menu` (it receives the item `id`) or `onAction` on an individual item. Items with `href` navigate. Use `variant="destructive"` for dangerous actions, and `MenuSeparator` between groups.

```jsx
import {
  Menu,
  MenuItem,
  MenuPopover,
  MenuRoot,
  MenuSeparator,
} from "@via-ds/components/menu";
import { Button } from "@via-ds/components/button";
import { Icon } from "@via-ds/icons";

export default function MenuExample() {
  return (
    <MenuRoot>
      <Button>
        Actions
        <Icon glyph="CaretDown" />
      </Button>
      <MenuPopover>
        <Menu onAction={(id) => console.log("Selected", id)}>
          <MenuItem id="edit">Edit</MenuItem>
          <MenuItem id="details" href="/details">
            View Details
          </MenuItem>
          <MenuItem id="archive" isDisabled>
            Disabled Action
          </MenuItem>
          <MenuSeparator />
          <MenuItem id="delete" variant="destructive">
            Delete
          </MenuItem>
        </Menu>
      </MenuPopover>
    </MenuRoot>
  );
}
```

## Data Display

### Table

`Table` is driven by the `useTable` hook, a wrapper around TanStack Table. Define columns, pass them and your data to `useTable`, then hand the returned object to `<Table table={table}>` and render the header groups and rows. Set `enableSorting: true` on a column (and pass `header` to `HeaderCell`) to get a sort button. `useTable` also accepts `hasSelectableRows` and `withPagination`.

```jsx
import {
  Table,
  TableHead,
  TableBody,
  HeaderRow,
  HeaderCell,
  Row,
  Cell,
  useTable,
  TanStack,
} from "@via-ds/components/table";

const transactions = [
  { id: "t1", date: "2025-03-02", customer: "Ada Lovelace", amount: 120.5, status: "settled" },
  { id: "t2", date: "2025-03-04", customer: "Grace Hopper", amount: 89.99, status: "pending" },
  { id: "t3", date: "2025-03-07", customer: "Alan Turing", amount: 302.1, status: "settled" },
];

/** @type {import("@via-ds/components/table").ViaColumnDef<(typeof transactions)[number]>[]} */
const columns = [
  { accessorKey: "date", header: "Date", enableSorting: true },
  { accessorKey: "customer", header: "Customer" },
  {
    accessorKey: "amount",
    header: "Amount",
    align: "right",
    enableSorting: true,
    cell: (info) => `$${Number(info.getValue()).toFixed(2)}`,
  },
  { accessorKey: "status", header: "Status" },
];

export default function TableExample() {
  const table = useTable({
    data: transactions,
    columns,
    initialState: { sorting: [{ id: "date", desc: true }] },
  });

  return (
    <Table table={table} shouldAlternateRowColor>
      <TableHead>
        {table.getHeaderGroups().map((headerGroup) => (
          <HeaderRow key={headerGroup.id}>
            {headerGroup.headers.map((header) => (
              <HeaderCell key={header.id} header={header}>
                {TanStack.flexRender(
                  header.column.columnDef.header,
                  header.getContext(),
                )}
              </HeaderCell>
            ))}
          </HeaderRow>
        ))}
      </TableHead>
      <TableBody>
        {table.getRowModel().rows.map((row) => (
          <Row key={row.id} row={row}>
            {row.getVisibleCells().map((cell) => (
              <Cell key={cell.id} cell={cell}>
                {TanStack.flexRender(
                  cell.column.columnDef.cell,
                  cell.getContext(),
                )}
              </Cell>
            ))}
          </Row>
        ))}
      </TableBody>
    </Table>
  );
}
```

### Code

Via has no syntax-highlighting code block. Use the `Code` typography style for multi-line code (it keeps whitespace and uses the monospace font) and `InlineCode` inside sentences. For copy-to-clipboard, use `Copyable` for a short single value, or wrap a `Button` in `CopyButton`.

```jsx
import { Code, InlineCode, Body } from "@via-ds/components/typography";
import { Copyable, CopyButton } from "@via-ds/components/copyable";
import { Button } from "@via-ds/components/button";
import { Icon } from "@via-ds/icons";

const doc = { name: "Ada", role: "engineer" };
const json = JSON.stringify(doc, null, 2);

export default function CodeExample() {
  return (
    <div className="flex flex-col gap-4">
      <Body>
        Run <InlineCode>npm run seed</InlineCode> to load sample data.
      </Body>
      <div className="flex items-start gap-2">
        <Code>{json}</Code>
        <CopyButton copyText={json}>
          <Button variant="tertiary" aria-label="Copy JSON">
            <Icon glyph="Copy" />
          </Button>
        </CopyButton>
      </div>
      <Copyable>mongodb+srv://cluster0.example.mongodb.net</Copyable>
    </div>
  );
}
```

## Feedback & Indicators

### Banner

`Banner` is a full-width message bar. `variant` is `info` (default), `success`, `warning`, or `danger`. Passing `onClose` adds a dismiss button.

```jsx
import { Banner } from "@via-ds/components/banner";

export default function BannerExample() {
  return (
    <div className="flex flex-col gap-2">
      <Banner variant="success">Operation completed successfully</Banner>
      <Banner variant="warning">Please review before proceeding</Banner>
      <Banner variant="danger">An error occurred</Banner>
      <Banner variant="info" onClose={() => {}}>
        New features available
      </Banner>
    </div>
  );
}
```

### Badge

`Badge` variants are semantic, not colors: `info` (default), `success`, `warning`, `error`, and `status` (neutral). `showIcon` adds the variant's icon. Map your own states onto these variants instead of building custom colored pills. For colored category tags with no status meaning, use `Chip` (inside a labelled `ChipGroup`).

```jsx
import { Badge } from "@via-ds/components/badge";
import { Chip, ChipGroup } from "@via-ds/components/chip";

const RISK_VARIANT = {
  critical: "error",
  high: "error",
  medium: "warning",
  low: "success",
};

function RiskBadge({ level, score }) {
  const variant = RISK_VARIANT[level?.toLowerCase()] ?? "status";
  return (
    <Badge variant={variant} showIcon>
      {score != null && `${score} - `}
      {level ?? "Unknown"}
    </Badge>
  );
}

export default function BadgeExample() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge variant="success">Active</Badge>
      <Badge variant="error">Error</Badge>
      <Badge variant="warning">Warning</Badge>
      <Badge variant="info">Info</Badge>
      <Badge variant="status">Draft</Badge>
      <RiskBadge level="High" score={72} />
      <ChipGroup aria-label="Features used">
        <Chip id="graphLookup" variant="blue">MongoDB $graphLookup</Chip>
      </ChipGroup>
    </div>
  );
}
```

### Callout

`Callout` highlights contextual content within a page. `variant` is `note` (default), `tip`, `important`, `warning`, or `example`. Put the heading in a `Text slot="title"`.

```jsx
import { Callout } from "@via-ds/components/callout";
import { Text } from "@via-ds/components/typography";

export default function CalloutExample() {
  return (
    <div className="flex flex-col gap-4">
      <Callout variant="note">
        <Text slot="title">Important Information</Text>
        <Text>This provides additional context to the user.</Text>
      </Callout>
      <Callout variant="warning">
        <Text slot="title">Warning</Text>
        <Text>This action cannot be undone.</Text>
      </Callout>
      <Callout variant="tip">
        <Text slot="title">Tip</Text>
        <Text>Remember to save your changes.</Text>
      </Callout>
    </div>
  );
}
```

### Modal

Via calls this `Dialog`, built on the native `<dialog>` element (top layer, focus trap, Escape to close, automatic close button — no z-index needed). Wrap a trigger `Button` and the `Dialog` in `DialogRoot`; the first `Button` becomes the trigger automatically, so do not also give it an `onPress` to toggle state. For controlled state, use `isOpen` / `onOpenChange` on `DialogRoot`.

Compose the body from `Header` (with `Text slot="title"`), `Content`, and `Footer`. A `Footer` button with `slot="cancel"` closes the dialog for you. `size` is `small` (400px), `medium` (600px, default), or `large` (960px).

```jsx
import { useState } from "react";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Header, Content, Footer } from "@via-ds/components/structure";
import { Button } from "@via-ds/components/button";
import { Body, Text } from "@via-ds/components/typography";

export default function ModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <DialogRoot isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button>View transaction</Button>
      <Dialog size="large">
        <Header>
          <Text slot="title">Transaction Details</Text>
          <Text slot="description">Last updated today</Text>
        </Header>
        <Content>
          <Body>Modal content goes here</Body>
        </Content>
        <Footer className="flex justify-end gap-2">
          <Button slot="cancel">Cancel</Button>
          <Button variant="primary" onPress={() => setIsOpen(false)}>
            Save Changes
          </Button>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
}
```

### LoadingIndicator

Via calls the spinner `ProgressCircle`. It is indeterminate by default; give it an `aria-label` that says what is loading. `size` runs from `small` (14px) through `medium`, `large`, `xlarge`, up to `4xlarge` (64px). For known progress, use `ProgressBar` with `value`.

```jsx
import { useState } from "react";
import { ProgressCircle } from "@via-ds/components/progress-circle";
import { ProgressBar } from "@via-ds/components/progress-bar";
import { Button } from "@via-ds/components/button";
import { Icon } from "@via-ds/icons";

export default function LoadingIndicatorExample() {
  const [loading, setLoading] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <ProgressCircle aria-label="Loading results" size="xlarge" />
      <Button
        variant="primary"
        isDisabled={loading}
        onPress={() => setLoading(true)}
      >
        {loading ? (
          <ProgressCircle aria-label="Submitting" size="small" />
        ) : (
          <Icon glyph="Plus" />
        )}
        {loading ? "Loading..." : "Submit"}
      </Button>
      <ProgressBar label="Import progress" value={40} />
    </div>
  );
}
```

### SkeletonLoader

Via has no separate skeleton shapes. Wrap real Via components in `<Skeleton isLoading>`, and the components that support it (`Text`, `Badge`, `Avatar`, `Table`, …) render as shimmer placeholders until loading finishes. Inside a loading `Skeleton`, `TableBody` shows `numSkeletonRows` placeholder rows (default 10).

```jsx
import { Skeleton } from "@via-ds/components/skeleton";
import { Card } from "@via-ds/components/card";
import { Avatar } from "@via-ds/components/avatar";
import { Badge } from "@via-ds/components/badge";
import { H3, Body } from "@via-ds/components/typography";

export default function SkeletonLoaderExample({ isLoading = true }) {
  return (
    <Skeleton isLoading={isLoading}>
      <Card className="flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <Avatar initials="A" />
          <H3>Customer profile</H3>
        </div>
        <Body>Account opened in 2019 with three linked products.</Body>
        <Badge variant="success">Active</Badge>
      </Card>
    </Skeleton>
  );
}
```

### Tooltip

A tooltip is `TooltipRoot` → `TooltipTrigger` (wrapping a single focusable element) → `Tooltip`. Place it with `side` (`top` default, `bottom`, `left`, `right`) and `align`. Wrap icon triggers in a `Button` so they can receive focus.

```jsx
import {
  Tooltip,
  TooltipRoot,
  TooltipTrigger,
} from "@via-ds/components/tooltip";
import { Button } from "@via-ds/components/button";
import { Icon } from "@via-ds/icons";

export default function TooltipExample() {
  return (
    <div className="flex items-center gap-4">
      <TooltipRoot>
        <TooltipTrigger>
          <Button>Hover Me</Button>
        </TooltipTrigger>
        <Tooltip>Tooltip content</Tooltip>
      </TooltipRoot>
      <TooltipRoot side="bottom">
        <TooltipTrigger>
          <Button variant="tertiary" aria-label="More information">
            <Icon glyph="InfoWithCircle" />
          </Button>
        </TooltipTrigger>
        <Tooltip>Additional information</Tooltip>
      </TooltipRoot>
    </div>
  );
}
```

### Avatar

`Avatar` shows an image (`src`), a single initial (`initials`), or a default person icon. `initials` uses only the first character, so get it from `getInitials`. Colors come from Via; there is no background-color prop.

```jsx
import { Avatar, getInitials } from "@via-ds/components/avatar";

export default function AvatarExample() {
  const { givenInitial } = getInitials("Jane Doe");

  return (
    <div className="flex items-center gap-2">
      <Avatar initials={givenInitial ?? undefined} aria-label="Jane Doe" />
      <Avatar size="large" src="/next.svg" alt="Profile photo" />
      <Avatar />
    </div>
  );
}
```

## Color System

All Via color is in CSS custom properties such as `--via-color-text-primary`, which come with `@via-ds/components/index.css`. There is no JavaScript palette object to import: reference tokens with `var(...)` in inline styles or CSS. Semantic tokens use `light-dark()`, so they follow `ViaProvider`'s `colorScheme` automatically.

```jsx
import { Body } from "@via-ds/components/typography";

export default function ColorSystemExample() {
  return (
    <div
      className="rounded-lg p-4"
      style={{
        backgroundColor: "var(--via-color-background-success)",
        border: "1px solid var(--via-color-border-success)",
      }}
    >
      <Body style={{ color: "var(--via-color-text-success)" }}>
        Saved successfully
      </Body>
    </div>
  );
}
```

### Color Groups

Pick a token by its **role**, not its hue:

- **Text** — `--via-color-text-primary`, `-secondary`, `-link`, plus the `-success` / `-warning` / `-error` / `-info` states
- **Background** — `--via-color-background-primary` (page), `-secondary` (nested surfaces), `-elevated` (overlays), plus the state backgrounds
- **Border** — `--via-color-border-primary` / `-secondary` / `-tertiary`, plus the state borders
- **Icon** — `--via-color-icon-primary`, `-secondary`, plus the state icons
- **Accent** — `--via-color-background-accent-blue`, `--via-color-text-accent-purple`, and the matching text/background/border tokens for blue, green, purple, red, and yellow. Use them for categories where color carries no status meaning

The primitive scales (`--via-color-green-100` … `-700`, and likewise for blue, red, yellow, purple, and neutral) exist but don't adapt to dark mode. Reach for them only when no semantic token fits, such as chart series.

See [PALETTE-GUIDE.md](./PALETTE-GUIDE.md) for the full token reference and usage rules.

## Spacing

Spacing tokens such as `--via-space-400` are named on a 4px base: the number ÷ 100 × 4 gives pixels.

- `--via-space-100`: 4px
- `--via-space-200`: 8px
- `--via-space-300`: 12px
- `--via-space-400`: 16px
- `--via-space-600`: 24px
- `--via-space-800`: 32px

Corner radii follow the same pattern: `--via-border-radius-control` (4px, inputs), `--via-border-radius-surface` (8px, cards), and `--via-border-radius-round` (pills). Tailwind's default scale is also 4px-based, so `gap-2`, `p-4`, and `mt-6` line up with `--via-space-200`, `-400`, and `-600`. Use whichever reads better in context.

```jsx
export default function SpacingExample() {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        padding: "var(--via-space-400)",
        gap: "var(--via-space-200)",
        borderRadius: "var(--via-border-radius-surface)",
        border: "1px solid var(--via-color-border-tertiary)",
      }}
    >
      <span>Content with consistent spacing</span>
      <span>Second item, 8px below</span>
    </div>
  );
}
```

## Advanced UI Patterns

These patterns combine Via components for common demo scenarios. Reach for a built-in component first (`Stepper`, `LabeledValue`, `Combobox`, `Disclosure`), and add custom markup only for the layout around it. Any custom color comes from a semantic color token such as `--via-color-text-secondary`.

### Processing Step Indicators

For a linear workflow, `Stepper` marks steps before `currentStep` as completed, the one at `currentStep` as current, and the rest as pending. Each `Step` needs a `textValue`. Pair it with a `ProgressCircle` and a `Badge` to show the work in progress.

```jsx
import { Stepper, Step } from "@via-ds/components/stepper";
import { Card } from "@via-ds/components/card";
import { Badge } from "@via-ds/components/badge";
import { ProgressCircle } from "@via-ds/components/progress-circle";
import { H3, Body, Description } from "@via-ds/components/typography";

const steps = [
  { id: "embed", title: "Embed query", description: "Generate a vector for the search text" },
  { id: "search", title: "Vector search", description: "Find semantically similar documents" },
  { id: "rank", title: "Rerank", description: "Combine vector and text scores" },
  { id: "answer", title: "Answer", description: "Summarize the top results" },
];

export default function ProcessingStepsExample({ currentStep = 1 }) {
  const active = steps[currentStep];
  const isDone = currentStep >= steps.length;

  return (
    <Card className="flex flex-col gap-4">
      <H3>Processing Steps</H3>
      <Stepper currentStep={currentStep}>
        {steps.map((step) => (
          <Step key={step.id} textValue={step.title}>
            {step.title}
          </Step>
        ))}
      </Stepper>
      {isDone ? (
        <Badge variant="success" showIcon>
          Complete
        </Badge>
      ) : (
        <div className="flex items-center gap-2">
          <ProgressCircle aria-label={`${active.title} in progress`} size="small" />
          <div>
            <Body>{active.title}</Body>
            <Description>{active.description}</Description>
          </div>
          <Badge variant="info">Processing</Badge>
        </div>
      )}
    </Card>
  );
}
```

### Grid Statistics Layout

Use `LabeledValue` for each statistic: the `Label` becomes the term, and the value goes alongside it. Tailwind handles the grid; the surface color comes from a token.

```jsx
import { LabeledValue } from "@via-ds/components/labeled-value";
import { Label, H2 } from "@via-ds/components/typography";

const stats = {
  total_connections: 156,
  flagged_entities: 12,
  avg_risk_score: 41,
  linked_accounts: 87,
};

export default function StatisticsGridExample({ data = stats }) {
  return (
    <div
      className="grid gap-4 rounded-lg p-4"
      style={{
        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
        backgroundColor: "var(--via-color-background-secondary)",
      }}
    >
      {Object.entries(data).map(([key, value]) => (
        <LabeledValue key={key} className="text-center">
          <Label>{key.replace(/_/g, " ")}</Label>
          <H2 elementType="span">{value}</H2>
        </LabeledValue>
      ))}
    </div>
  );
}
```

### Enhanced Modal with Custom Footer

A `Footer` can mix supporting text with actions. `slot="cancel"` closes the dialog; the save button runs your handler, then closes it through the controlled `isOpen`.

```jsx
import { useState } from "react";
import { Dialog, DialogRoot } from "@via-ds/components/dialog";
import { Header, Content, Footer } from "@via-ds/components/structure";
import { Button } from "@via-ds/components/button";
import { Body, Disclaimer, Text } from "@via-ds/components/typography";

export default function EnhancedModalExample() {
  const [isOpen, setIsOpen] = useState(false);

  const handleSave = () => {
    // persist changes here
    setIsOpen(false);
  };

  return (
    <DialogRoot isOpen={isOpen} onOpenChange={setIsOpen}>
      <Button variant="primary">Edit entity</Button>
      <Dialog size="large">
        <Header>
          <Text slot="title">Entity Details</Text>
        </Header>
        <Content>
          <Body>Modal content goes here</Body>
        </Content>
        <Footer className="flex items-center justify-between gap-2">
          <Disclaimer>
            Last updated: {new Date().toLocaleDateString()}
          </Disclaimer>
          <div className="flex gap-2">
            <Button slot="cancel">Cancel</Button>
            <Button variant="primary" onPress={handleSave}>
              Save Changes
            </Button>
          </div>
        </Footer>
      </Dialog>
    </DialogRoot>
  );
}
```

### Search with Autocomplete

`Combobox` replaces a hand-built input plus floating suggestion list. It handles the popover, keyboard navigation, and focus. Feed it filtered `items` from `onInputChange` (after fetching from your API), and react to a pick with `onChange`. A `ComboboxItem` can carry a `Text slot="description"` for a second line. For a plain search box with no suggestions, use `SearchField`.

```jsx
import { useMemo, useState } from "react";
import { Combobox, ComboboxItem } from "@via-ds/components/combobox";
import { SearchField } from "@via-ds/components/search-field";
import { Text } from "@via-ds/components/typography";

const entities = [
  { id: "e1", name: "Acme Holdings", type: "Business", matchReason: "Name match" },
  { id: "e2", name: "Ada Lovelace", type: "Individual", matchReason: "Alias match" },
  { id: "e3", name: "Atlas Partners", type: "Business", matchReason: "Address match" },
];

export default function SearchWithAutocompleteExample({ onSearch = console.log }) {
  const [query, setQuery] = useState("");

  // In a real app, fetch suggestions from your API inside onInputChange.
  const suggestions = useMemo(
    () =>
      entities.filter((e) =>
        e.name.toLowerCase().includes(query.toLowerCase()),
      ),
    [query],
  );

  return (
    <div className="flex flex-col gap-4">
      <Combobox
        label="Search entities"
        placeholder="Search entities..."
        menuTriggerAriaLabel="Show suggestions"
        items={suggestions}
        inputValue={query}
        onInputChange={setQuery}
        onChange={(id) => {
          const match = entities.find((e) => e.id === id);
          if (match) onSearch(match);
        }}
      >
        {(entity) => (
          <ComboboxItem id={entity.id} textValue={entity.name}>
            <Text>{entity.name}</Text>
            <Text slot="description">
              {entity.type} • {entity.matchReason}
            </Text>
          </ComboboxItem>
        )}
      </Combobox>
      <SearchField label="Quick filter" placeholder="Filter results" />
    </div>
  );
}
```

### Complex Loading States

Use a large `ProgressCircle` for the active stage and color each stage icon with a semantic icon token.

```jsx
import { Card } from "@via-ds/components/card";
import { ProgressCircle } from "@via-ds/components/progress-circle";
import { H3, Body, Description } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";

/** @type {{ id: string, title: string, icon: import("@via-ds/icons").GlyphName, description: string }[]} */
const defaultStages = [
  { id: "fetch", title: "Fetch", icon: "Download", description: "Loading documents from the collection..." },
  { id: "index", title: "Index", icon: "SearchIndex", description: "Building the search index..." },
  { id: "analyze", title: "Analyze", icon: "Chart", description: "Running the aggregation pipeline..." },
];

export default function ComplexLoadingStateExample({ stage = 1, stages = defaultStages }) {
  return (
    <Card>
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-4">
        <ProgressCircle aria-label="Processing request" size="3xlarge" />
        <H3>Processing Request</H3>
        <Description>{stages[stage]?.description ?? "Processing..."}</Description>
        <div className="mt-2 flex gap-8">
          {stages.map((s, index) => (
            <div
              key={s.id}
              className="flex flex-col items-center gap-1"
              style={{ opacity: index <= stage ? 1 : 0.5 }}
            >
              <Icon
                glyph={s.icon}
                size="xlarge"
                fill={
                  index < stage
                    ? "var(--via-color-icon-success)"
                    : "var(--via-color-icon-secondary)"
                }
              />
              <Body>{s.title}</Body>
            </div>
          ))}
        </div>
      </div>
    </Card>
  );
}
```

### Expandable Content with Code

Combine `Disclosure` (collapsible) with a `Code` block and a `CopyButton`. Use this to show the query or pipeline behind a result.

```jsx
import {
  Disclosure,
  DisclosureHeader,
  DisclosurePanel,
} from "@via-ds/components/disclosure";
import { CopyButton } from "@via-ds/components/copyable";
import { Button } from "@via-ds/components/button";
import { Code, Description, Text } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";

const pipeline = [
  { $match: { status: "active" } },
  { $group: { _id: "$region", total: { $sum: "$amount" } } },
];

export default function ExpandableCodeExample({ queryData = pipeline }) {
  const json = JSON.stringify(queryData, null, 2);

  return (
    <Disclosure defaultExpanded={false} className="mt-4">
      <DisclosureHeader>
        <Text slot="title">Query Details</Text>
      </DisclosureHeader>
      <DisclosurePanel>
        <Description>Database aggregation pipeline executed:</Description>
        <div className="mt-2 flex max-h-[300px] items-start gap-2 overflow-auto">
          <Code>{json}</Code>
          <CopyButton copyText={json}>
            <Button variant="tertiary" aria-label="Copy pipeline">
              <Icon glyph="Copy" />
            </Button>
          </CopyButton>
        </div>
      </DisclosurePanel>
    </Disclosure>
  );
}
```

### Real-time Event Notifications

Map each change-stream operation to a `Banner` variant. Don't override the banner's background; the variant sets the colors. For short-lived notifications that stack in a corner, mount one `<Toaster />` at the app root and call `toast.success(...)`, `toast.info(...)`, `toast.warning(...)`, or `toast.error(...)` from anywhere.

```jsx
import { Banner } from "@via-ds/components/banner";
import { Toaster, toast } from "@via-ds/components/toast";
import { Button } from "@via-ds/components/button";
import { Body } from "@via-ds/components/typography";

const VARIANT_BY_OPERATION = {
  insert: "success",
  update: "info",
  replace: "info",
  delete: "warning",
};

function EventNotification({ event, onDismiss }) {
  return (
    <Banner
      variant={VARIANT_BY_OPERATION[event.operationType] ?? "info"}
      onClose={onDismiss}
      className="mb-2"
    >
      <Body>
        {new Date(event.timestamp).toLocaleTimeString()} - {event.description}
      </Body>
    </Banner>
  );
}

export default function EventNotificationsExample() {
  return (
    <div>
      <EventNotification
        event={{
          operationType: "insert",
          timestamp: Date.now(),
          description: "New transaction recorded",
        }}
        onDismiss={() => {}}
      />
      <Toaster />
      <Button onPress={() => toast.success("Document updated")}>
        Show toast
      </Button>
    </div>
  );
}
```

### Custom Node Components for Flow Diagrams

Diagram libraries such as React Flow render your own node components, and Via has no node component. Build the node shell with plain markup, using Via tokens for colors, borders, radius, and shadow, and Via components for its contents. The example below omits the library's `Handle`s so it stands alone; add them inside the node as the library requires.

```jsx
import { Badge } from "@via-ds/components/badge";
import { ProgressCircle } from "@via-ds/components/progress-circle";
import { Body, Description } from "@via-ds/components/typography";
import { Icon } from "@via-ds/icons";

const NODE_TOKENS = {
  active: {
    background: "var(--via-color-background-info)",
    border: "var(--via-color-border-info)",
  },
  completed: {
    background: "var(--via-color-background-success)",
    border: "var(--via-color-border-success)",
  },
  pending: {
    background: "var(--via-color-background-secondary)",
    border: "var(--via-color-border-secondary)",
  },
};

function ProcessingNode({ data }) {
  const { label, stage, isActive, isCompleted } = data;
  const status = isActive ? "active" : isCompleted ? "completed" : "pending";
  const tokens = NODE_TOKENS[status];

  return (
    <div
      className="flex min-w-[180px] items-center gap-2 p-4"
      style={{
        backgroundColor: tokens.background,
        border: `2px solid ${tokens.border}`,
        borderRadius: "var(--via-border-radius-surface)",
        boxShadow: isActive ? "var(--via-shadow-light-02)" : "var(--via-shadow-light-01)",
      }}
    >
      {isActive && <ProgressCircle aria-label={`${label} running`} size="small" />}
      {isCompleted && (
        <Icon glyph="CheckmarkWithCircle" fill="var(--via-color-icon-success)" />
      )}
      <div>
        <Body>{label}</Body>
        {stage && <Description>{stage}</Description>}
      </div>
    </div>
  );
}

function DecisionNode({ data }) {
  const { label, isActive, isCompleted } = data;

  return (
    <div className="flex flex-col items-center gap-1">
      <Icon
        glyph={isCompleted ? "CheckmarkWithCircle" : "QuestionMarkWithCircle"}
        size="large"
        fill={
          isCompleted
            ? "var(--via-color-icon-success)"
            : isActive
              ? "var(--via-color-icon-info)"
              : "var(--via-color-icon-secondary)"
        }
      />
      <Badge variant={isCompleted ? "success" : isActive ? "info" : "status"}>
        {label}
      </Badge>
    </div>
  );
}

export default function FlowNodesExample() {
  return (
    <div className="flex items-center gap-6">
      <ProcessingNode data={{ label: "Vector search", stage: "Stage 2", isActive: true }} />
      <ProcessingNode data={{ label: "Embed query", isCompleted: true }} />
      <DecisionNode data={{ label: "Fraud?", isActive: true }} />
    </div>
  );
}
```

### Advanced Toggle Patterns

A `Switch` with supporting copy and a conditional warning. Use a `Callout` for the restart notice rather than a hand-styled yellow box.

```jsx
import { useState } from "react";
import { Switch } from "@via-ds/components/switch";
import { Callout } from "@via-ds/components/callout";
import { Description, Text } from "@via-ds/components/typography";

function FeatureToggle({
  feature,
  enabled,
  onToggle,
  description,
  isDisabled = false,
  requiresRestart = false,
}) {
  return (
    <div
      className="flex flex-col gap-2 p-4"
      style={{
        border: "1px solid var(--via-color-border-tertiary)",
        borderRadius: "var(--via-border-radius-surface)",
        backgroundColor: isDisabled
          ? "var(--via-color-background-disabled)"
          : "var(--via-color-background-primary)",
      }}
    >
      <Switch isSelected={enabled} onChange={onToggle} isDisabled={isDisabled}>
        {feature}
      </Switch>
      <Description>{description}</Description>
      {requiresRestart && enabled && (
        <Callout variant="warning">
          <Text>Requires restart to take effect</Text>
        </Callout>
      )}
    </div>
  );
}

export default function AdvancedToggleExample() {
  const [enabled, setEnabled] = useState(true);

  return (
    <FeatureToggle
      feature="Change streams"
      description="Push database changes to the UI in real time"
      enabled={enabled}
      onToggle={setEnabled}
      requiresRestart
    />
  );
}
```

### WebSocket Connection Status

`Badge` with `showIcon` covers both the color and the status icon; add a small dot for the live pulse.

```jsx
import { Badge } from "@via-ds/components/badge";
import { Disclaimer } from "@via-ds/components/typography";

function ConnectionStatus({ isConnected, lastEventTime = "", eventCount = 0 }) {
  return (
    <div
      className="flex items-center gap-2 p-2"
      style={{
        backgroundColor: isConnected
          ? "var(--via-color-background-success)"
          : "var(--via-color-background-error)",
        border: `1px solid ${
          isConnected
            ? "var(--via-color-border-onsuccess)"
            : "var(--via-color-border-onerror)"
        }`,
        borderRadius: "var(--via-border-radius-surface)",
      }}
    >
      <span
        className={`h-2 w-2 rounded-full ${isConnected ? "animate-pulse" : ""}`}
        style={{
          backgroundColor: isConnected
            ? "var(--via-color-icon-success)"
            : "var(--via-color-icon-error)",
        }}
      />
      <div className="flex flex-col gap-1">
        <Badge variant={isConnected ? "success" : "error"} showIcon>
          {isConnected ? "Connected" : "Disconnected"}
        </Badge>
        <Disclaimer>
          {isConnected
            ? `${eventCount} events • Last: ${lastEventTime}`
            : "Connection lost"}
        </Disclaimer>
      </div>
    </div>
  );
}

export default function ConnectionStatusExample() {
  return (
    <div className="flex flex-col gap-2">
      <ConnectionStatus isConnected lastEventTime="12:04:31" eventCount={42} />
      <ConnectionStatus isConnected={false} />
    </div>
  );
}
```

### Performance Comparison Panels

Two side-by-side `Card`s of `LabeledValue` rows, with a `Select` for the timeframe. Better and worse values use the success and error text tokens.

```jsx
import { useState } from "react";
import { Card } from "@via-ds/components/card";
import { Select, SelectItem } from "@via-ds/components/select";
import { Button } from "@via-ds/components/button";
import { LabeledValue } from "@via-ds/components/labeled-value";
import { H3, H4, Body, Label } from "@via-ds/components/typography";

const METRICS = [
  { key: "accuracy", label: "Accuracy", format: "percentage" },
  { key: "precision", label: "Precision", format: "percentage" },
  { key: "f1_score", label: "F1 Score", format: "decimal" },
  { key: "response_time", label: "Avg Response Time", format: "ms", lowerIsBetter: true },
];

const formatValue = (value, format) => {
  if (value == null) return "—";
  if (format === "percentage") return `${(value * 100).toFixed(1)}%`;
  if (format === "decimal") return value.toFixed(3);
  if (format === "ms") return `${value.toFixed(0)}ms`;
  return value;
};

const comparisonColor = (primary, comparison, lowerIsBetter) => {
  if (primary == null || comparison == null || primary === comparison) {
    return "var(--via-color-text-primary)";
  }
  const better = lowerIsBetter ? comparison < primary : comparison > primary;
  return better ? "var(--via-color-text-success)" : "var(--via-color-text-error)";
};

function ModelPanel({ title, model, baseline = null }) {
  return (
    <Card className="flex flex-col gap-2">
      <Label>{title}</Label>
      <H4>{model?.name ?? "None Selected"}</H4>
      {model?.metrics &&
        METRICS.map((m) => (
          <LabeledValue key={m.key} orientation="horizontal" className="justify-between">
            <Label>{m.label}</Label>
            <Body
              style={{
                color: baseline
                  ? comparisonColor(baseline.metrics?.[m.key], model.metrics[m.key], m.lowerIsBetter)
                  : undefined,
              }}
            >
              {formatValue(model.metrics[m.key], m.format)}
            </Body>
          </LabeledValue>
        ))}
    </Card>
  );
}

export default function PerformanceComparisonExample({
  primaryModel = { name: "fraud-v1", metrics: { accuracy: 0.91, precision: 0.88, f1_score: 0.874, response_time: 42 } },
  comparisonModel = { name: "fraud-v2", metrics: { accuracy: 0.94, precision: 0.86, f1_score: 0.889, response_time: 38 } },
  onStartComparison = () => {},
}) {
  const [timeframe, setTimeframe] = useState("24h");

  return (
    <Card className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <H3>Performance Comparison</H3>
        <div className="flex items-end gap-2">
          <Select
            label="Timeframe"
            value={timeframe}
            onChange={(key) => setTimeframe(String(key))}
            size="small"
          >
            <SelectItem id="1h">Last Hour</SelectItem>
            <SelectItem id="24h">Last 24 Hours</SelectItem>
            <SelectItem id="7d">Last 7 Days</SelectItem>
            <SelectItem id="30d">Last 30 Days</SelectItem>
          </Select>
          <Button
            variant="primary"
            size="small"
            onPress={onStartComparison}
            isDisabled={!primaryModel || !comparisonModel}
          >
            Compare
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <ModelPanel title="Primary Model" model={primaryModel} />
        <ModelPanel title="Comparison Model" model={comparisonModel} baseline={primaryModel} />
      </div>
    </Card>
  );
}
```

### Model Configuration Forms

A full form: Via fields with inline validation, a `Switch` group for feature flags, a `Callout` for unsaved changes, and actions at the bottom.

```jsx
import { useState } from "react";
import { Card } from "@via-ds/components/card";
import { TextField } from "@via-ds/components/text-field";
import { NumberField } from "@via-ds/components/number-field";
import { Select, SelectItem } from "@via-ds/components/select";
import { Switch } from "@via-ds/components/switch";
import { Callout } from "@via-ds/components/callout";
import { Button } from "@via-ds/components/button";
import { H3, Label, Text } from "@via-ds/components/typography";

const FLAGS = [
  { key: "enableAutoRetrain", label: "Enable Auto-Retraining" },
  { key: "enableExplainability", label: "Enable Explainability" },
  { key: "enableMonitoring", label: "Enable Performance Monitoring" },
];

export default function ModelConfigFormExample({
  model = {},
  onSave = console.log,
  onCancel = () => {},
  isEditing = false,
}) {
  const [config, setConfig] = useState(/** @type {Record<string, any>} */ (model));
  const [isDirty, setIsDirty] = useState(false);
  const nameError = isDirty && !config.name ? "Model name is required" : null;

  const handleFieldChange = (field, value) => {
    setConfig((prev) => ({ ...prev, [field]: value }));
    setIsDirty(true);
  };

  return (
    <Card className="flex flex-col gap-6">
      <H3>{isEditing ? "Edit Model Configuration" : "New Model Configuration"}</H3>

      <div className="grid gap-4">
        <TextField
          label="Model Name"
          placeholder="Enter model name"
          value={config.name ?? ""}
          onChange={(value) => handleFieldChange("name", value)}
          isRequired
          isInvalid={Boolean(nameError)}
          errorMessage={nameError}
        />

        <Select
          label="Model Type"
          placeholder="Select model type"
          value={config.type ?? null}
          onChange={(value) => handleFieldChange("type", value)}
        >
          <SelectItem id="classification">Classification</SelectItem>
          <SelectItem id="regression">Regression</SelectItem>
          <SelectItem id="clustering">Clustering</SelectItem>
          <SelectItem id="anomaly_detection">Anomaly Detection</SelectItem>
        </Select>

        <div className="grid grid-cols-2 gap-4">
          <NumberField
            label="Threshold"
            minValue={0}
            maxValue={1}
            step={0.01}
            value={config.threshold ?? NaN}
            onChange={(value) => handleFieldChange("threshold", value)}
          />
          <NumberField
            label="Max Iterations"
            minValue={1}
            value={config.maxIterations ?? NaN}
            onChange={(value) => handleFieldChange("maxIterations", value)}
          />
        </div>

        <div
          className="flex flex-col gap-2 p-4"
          style={{
            backgroundColor: "var(--via-color-background-secondary)",
            border: "1px solid var(--via-color-border-tertiary)",
            borderRadius: "var(--via-border-radius-surface)",
          }}
        >
          <Label>Feature Flags</Label>
          {FLAGS.map((flag) => (
            <Switch
              key={flag.key}
              isSelected={Boolean(config[flag.key])}
              onChange={(checked) => handleFieldChange(flag.key, checked)}
            >
              {flag.label}
            </Switch>
          ))}
        </div>

        {isDirty && (
          <Callout variant="warning">
            <Text slot="title">Unsaved Changes</Text>
            <Text>You have unsaved changes. Make sure to save before navigating away.</Text>
          </Callout>
        )}
      </div>

      <div
        className="flex justify-end gap-2 pt-4"
        style={{ borderTop: "1px solid var(--via-color-border-tertiary)" }}
      >
        <Button onPress={onCancel}>Cancel</Button>
        <Button
          variant="primary"
          onPress={() => onSave(config)}
          isDisabled={!isDirty || Boolean(nameError)}
        >
          {isEditing ? "Update Model" : "Create Model"}
        </Button>
      </div>
    </Card>
  );
}
```

## Additional Resources

Via has no public documentation site. The installed packages are the reference:

- **Component APIs** — `node_modules/@via-ds/components/dist/<component>/*.types.d.ts`. Every prop is documented in JSDoc, including the required composition for compound components.
- **Icons** — `node_modules/@via-ds/icons/dist/icon/Icon.types.d.ts` lists all 188 glyph names.
- **Tokens** — `node_modules/@via-ds/tokens/dist/tokens.css` defines every token. `import tokens from "@via-ds/tokens"` gives the same values, with a usage description for each, in JavaScript.
- **This repo** — [PALETTE-GUIDE.md](./PALETTE-GUIDE.md) for color rules, and `node scripts/check-style-guides.mjs` to verify that this guide's examples still type-check against the installed Via version.
