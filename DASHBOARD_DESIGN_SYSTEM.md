# Gomindz dashboard design system

Use one operations dashboard with light and dark themes for bureau staff and Gomindz platform administrators. Both themes share the same layout, typography, and components. Dark uses near-black navigation and layered charcoal surfaces. Light uses neutral white and soft grey surfaces. Use the blue from the action button reference as the primary accent. Transfer amounts, statuses, and staff actions should be easy to scan in both themes.

Place the reference folder beside the frontend and backend folders at the project root. Open the original images at full size before implementing each component. Match the specified visual treatment closely using Gomindz typography, icons, labels, and component details.

## Shell

The shell is built in [components/app-shell](components/app-shell). Every console page renders inside it.

- **Reference:** `7aceabd688f0a293d04336e1ddae90c6.webp` for the sidebar, the inset rounded content panel and the spacing. `2063d9cb7421ca5417e8a786cb030511.webp` for responsive behavior. `068135a5cdb43b28f32815022cc46781.webp` stays an alternate; its AI side panel is a future reference. `d31039181e4bdebd3a1d9eefa8b6a149.webp` for compact buttons, filter chips and the pager.
- **Sidebar:** the workspace switcher (bureau name and the member's role) at the top, navigation groups below, and a one-line KYB meter at the bottom for bureau admins until KYB is approved. It collapses to an icon rail on desktop and becomes a drawer on mobile.
- **Top bar:** sidebar toggle and breadcrumb (workspace, then page) on the left. Page search (⌘K), theme and account on the right.
- **One place for each control.** Do not repeat search, theme or account in the sidebar.
- **Padding:** the shell gives every page 16px. Pages do not set their own `max-w` or `mx-auto`.
- **Transmit** (`Datafin/transmit/frontend`) is the guide for restraint: small quiet type, stock borders, no decorative controls.

## Sidebar items by workspace

### Bureau workspace

Group names in bold are labels, not links. Every item beneath one is its own sidebar entry and its own page. Overview stands alone.

- **Overview**
- **Operations**
  - Transfers
  - Cash Pickup
- **Customers**
  - Customers
  - KYC Review
- **Finance**
  - Ledger
  - Liquidity
  - Settlement
  - Reconciliation
- **Settings**
  - Corridors
  - Pricing
  - Currency Limits
  - Partners
  - Branches
  - Staff (members and pending invitations)
  - Business Verification (KYB)
  - Audit Log

### Platform workspace

- **Bureaus**
- **KYB Review**
- **Audit Log**

Keep this order in the desktop sidebar and mobile drawer. Groups start open and collapse only when someone closes them. Show entries according to the active workspace and the role gates in [nav-items.ts](components/app-shell/nav-items.ts), which mirror the API routes. Hide empty groups. Backend authorization remains authoritative. Keep beneficiaries in the customer record and routes in the corridor workflow. An entry without an `href` is not built yet: it is muted and does nothing.

## Building blocks

Reuse these before making a new one.

- **[PageHeader](components/page-header.tsx)** opens every page with a title and one-line description.
- **Card** (stock shadcn/ui) is the surface for metrics, charts, lists and tables. Use one surface, with no nested panels.
- **[PanelCard](components/panel-card.tsx)** is used only by the Bureaus placeholder. Replace it with Card when that page is built.
- **[PanelEmpty](components/panel-empty.tsx)** is the empty state: a title and one line saying what will appear or what to change.
- **[Segmented](components/overview/segmented.tsx)** switches a view or range.
- **[Pager](components/pager.tsx)** is the table footer: page of pages, rows per page and result count. **[SearchInput](components/search-input.tsx)** opens the filter row.
- **[FilterChips](components/filter-chips.tsx)**, and **[FactRow](components/fact-row.tsx)** are the filter row and dialog fact rows.
- **[StatColumn](components/stat-column.tsx)** is one column of an analytics card (label, figure, chart), from `dcdc387df0270974ed295b4e06fe3f79.webp`. Customers and KYC Review open with one; [Sparkline](components/charts/sparkline.tsx) draws its small charts.
- **Review queues** use a split desk, list beside file, as on KYC Review and Reconciliation, instead of a table and dialog. Where two sides disagree, show them side by side and mark the fields that differ, as in [CaseCompare](components/reconciliation/case-compare.tsx).
- **[Transfer status](components/transfer/transfer-status.tsx)** is dot and text in tables, and a tinted badge on a single record.
- **[Icons](components/icons)** are hand-drawn duotone SVGs for navigation, panels and record facts. Draw new ones in the same grid (24px, 1.5 stroke, one soft fill). Lucide is for small utility glyphs only.
- **[DatePicker](components/date-picker.tsx)** is shadcn's Popover and Calendar, used for every date field. Never use a native date input.
- **Money** uses [formatMinor](lib/money.ts) on the API's digit strings. **Dates** use [lib/date.ts](lib/date.ts).

## Theme and typography

- Use [globals.css](app/globals.css) as the shared source for light and dark colours, button states, focus, layout, and status tones, under shadcn/ui variable names. [dashboard.tokens.css](dashboard.tokens.css) is superseded: its values were approximations and it is not imported. Measured from the references: dark canvas and sidebar `#060508`, surface `#18181c`, selected row `#2d2d31`; light canvas and sidebar `#f4f6f8`, surface `#ffffff`, selected row `#e9ebee`; primary `#5466f6`. Shell: 216px sidebar, 8px panel inset, 47px top bar, 32px rows on a 34px pitch, 14px navigation text. Borders, inputs and radius are the stock shadcn/ui values; do not restyle component borders. Use light as the base and the `.dark` class for dark overrides.
- Use the compact sans-serif typography in `7aceabd688f0a293d04336e1ddae90c6.webp` as the primary reference. The invoice typography in `9abf8861d18485de6affec27283d526c.webp` is the alternative. **Geist** is the family across both themes, matching the invoice reference and the Transmit project. Navigation is weight 400, selected rows and titles 500, headings 600. Use tabular numerals for money and counts.
- Start at 26/34 for page headings, 16/24 for section headings, 14/20 for body, and 12/16 for metadata and table headings. Use SVG icons and SVG artwork for any illustrations or complex interface graphics.

- Buttons, menu items and options use the pointer cursor, set once in [globals.css](app/globals.css).
- Rendered markup never depends on the theme hook. The server cannot know the theme, so use CSS classes; only ApexCharts options read it. Check new pages for hydration warnings on the dev server, since production builds do not report them.

## Overview

- **Reference:** `47325ec59685a94977565a83806b6a3f.webp` for the composition: a KPI row, a main chart beside Top corridors, then Recent transfers beside Exceptions.
- **Main chart:** one card with two views at the same height. **Volume** is an area line of money paid out, with the previous period dashed, in one currency. **Flow** is transfers funded above zero and paid out below, from the columns in `2063d9cb7421ca5417e8a786cb030511.webp`.
- **ApexCharts only**, through [apex-chart.tsx](components/charts/apex-chart.tsx). Dotted horizontal grid, day separators behind the marks, right-hand axis on Volume, a value pill in place of the tick it covers, and the latest date in the accent colour. Give every series a unit and keep currencies separate. Never add a second, unlabelled scale.

## List pages

Transfers is the pattern for list pages: PageHeader, filter row, table card, pager, and a record dialog.

- **Table:** `4f47d809ee94b0f388e38a6eb151ea76.webp` guides the header row, separators, row rhythm and the two-line first cell. Treat its title, search bar and surrounding chrome as outside the pattern. The whole row opens the record. Right-align money, show the currency, and put status text beside its dot. Wide tables scroll inside their card.
- **Filter row:** from `d31039181e4bdebd3a1d9eefa8b6a149.webp`: search, a compact select, a divider, then one chip per status. It scrolls sideways on narrow screens. Changing a filter returns to page 1.
- **Design the page staff need.** Include search, totals and names on sample data. Backend gaps are found and filled when the slice is wired.

## Dialogs, details, and feedback

- **Form dialog** — `b6b4346a8d96530ba9bfc9ab67de40f1.webp` guides the compact form, grouped fields, and clear footer actions.
- **Confirmation** — sensitive actions close the record, then open one [ConfirmDialog](components/confirm-dialog.tsx) in the focused-prompt style below: never a dialog on a dialog. Where the API needs a reason (5 to 500 characters, kept in the audit log), staff tap a preset; "Other" opens a text field.
- **Focused prompt** — `862dba8d2a0659b49690946735e12fff.webp` guides the centred illustration, short explanation, primary action, and secondary dismiss action.
- **Access and selection dialog** — `original-ed927c88ca310183edb97c52719a49a2.webp` guides the compact list, per-row controls, and separated footer.
- **Upload dialog** — `original-08488d0f9a87b84a0dcb28fa0f98e660.webp` guides the drop zone, optional instructions, and footer.
- **Record details** — use a centred shadcn/ui Dialog for detail views. Adapt the content order from `original-bb9acefc9905197312345a57ad5ca54c.webp`: title and status, label/value rows, summary, then timeline or related records in a scrollable body. Keep this as a modal, with the table context visible behind it. Give dialogs a bounded height, keyboard focus management, and a clear close action. [RecordDialog](components/record-dialog.tsx) is the frame and [TransferDialog](components/transfer/transfer-dialog.tsx) the pattern: a close and copy bar, facts with icons, a tinted Amounts block, tabs, and a footer that appears only when an action is allowed. Its body scrolls without a visible scrollbar and fades at the bottom edge.
- **Progressive flows** — `4dda84a91a3ecaf47d2c21268137e8c7.webp` guides task lists and progress indicators when a flow has meaningful steps.
- **Toast** — use React Hot Toast and `be8ed8212c74b9073108ff36bd5b3cfe.webp` for the compact surface, icon, concise message, and optional action or dismiss control. Theme the toast with the same tokens. Keep validation close to its fields.
- Cash pickup actions retain separate **Claim pickup** and **Confirm cash handed over** controls and show the claim and branch before staff act. [Cash Pickup](components/cash-pickup) is the pattern for a progressive flow: the action card beside a step list from `4dda84a91a3ecaf47d2c21268137e8c7.webp`.

## Roadmap

Each step is built with sample data, reviewed against its references in both themes and at mobile width, then approved before the next.

1. Shell: built.
2. Overview: built with sample data.
3. Transfers: built with sample data.
4. Cash Pickup: built with sample data.
5. Customers and KYC Review: built with sample data, awaiting review.
6. Next: Ledger, then the remaining pages in sidebar order.
7. Wiring starts after the pages are approved, following the endpoint review process in the global Claude instructions: TanStack Query for server state, Axios for HTTP, Zustand for shared UI state. A slice's sample file is deleted when it is wired.
