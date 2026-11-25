# Gomindz dashboard design system

Use one operations dashboard with light and dark themes for bureau staff and Gomindz platform administrators. Both themes share the same layout, typography, and components. Dark uses near-black navigation and layered charcoal surfaces. Light uses neutral white and soft grey surfaces. Use the blue from the action button reference as the primary accent. Transfer amounts, statuses, and staff actions should be easy to scan in both themes.

Place the reference folder beside the frontend and backend folders at the project root. Open the original images at full size before implementing each component. Match the specified visual treatment closely using Gomindz typography, icons, labels, and component details.

## Sidebar and header

- Use `7aceabd688f0a293d04336e1ddae90c6.webp` for the dark theme and primary sidebar reference. Adopt its compact navigation, grouped labels, subtle dividers, and distinct selected row. Keep the same structure in light mode. The header shows the active workspace, theme switch, and account controls.
- Use `d31039181e4bdebd3a1d9eefa8b6a149.webp` for buttons and navigation actions. Study the compact buttons in its top-right corner: short labels, restrained rounding, clean icon alignment, quiet secondary actions, and a strong blue primary action.
- Use `2063d9cb7421ca5417e8a786cb030511.webp` for responsive behavior. Collapse navigation into a menu drawer, stack panels, and keep the most useful information first on narrow screens. Wide tables scroll within their own region.
- Keep `068135a5cdb43b28f32815022cc46781.webp` as an alternate sidebar reference. Its AI side panel is a future reference.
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
  - Partner Connections
  - Branches
  - Staff
  - Invitations
  - Business Verification (KYB)
  - Audit Log

### Platform workspace

- **Bureaus**
- **KYB Review**
- **Audit Log**

Keep this order in the desktop sidebar and mobile drawer. Show entries according to the active workspace and staff permissions. Hide empty groups. Backend authorization remains authoritative. Keep beneficiaries in the customer record and routes in the corridor workflow. The first shell can show the navigation structure, with only implemented screens as active destinations.

## Theme and typography

- Use [globals.css](app/globals.css) as the shared source for light and dark colours, button states, focus, layout, and status tones, under shadcn/ui variable names. [dashboard.tokens.css](dashboard.tokens.css) is the original value reference and is not imported. Use light as the base and the `.dark` class for dark overrides.
- Use the compact sans-serif typography in `7aceabd688f0a293d04336e1ddae90c6.webp` as the primary reference. The invoice typography in `9abf8861d18485de6affec27283d526c.webp` is the alternative. **Geist** is the starting family across both themes, chosen as a visual approximation. Use tabular numerals for money and counts.
- Start at 26/34 for page headings, 16/24 for section headings, 14/20 for body, and 12/16 for metadata and table headings. Use SVG icons and SVG artwork for any illustrations or complex interface graphics.

## Overview and tables

- Use `47325ec59685a94977565a83806b6a3f.webp` for the Overview composition in both themes. Start with a compact KPI row, a main chart beside an operational summary, then a wider recent transfers table and a smaller exception or activity panel. Example metrics are transfers today, awaiting funding, ready for pickup, and exceptions.
- Use **ApexCharts only** for charts. Match the references' plot density, compact axes, subtle grid, tooltip placement, and series weights closely. Use the main plot in `47325ec59685a94977565a83806b6a3f.webp` for chart framing and the positive/negative columns in `2063d9cb7421ca5417e8a786cb030511.webp` when a report has actual inflows and outflows. Use remittance series such as daily funded and paid transfer counts. Give every series a clear unit and keep currencies separate when charting money.
- Use `4f47d809ee94b0f388e38a6eb151ea76.webp` for **the table itself**. Follow the header row, subtle separators, row rhythm, and primary/secondary text hierarchy. Treat the reference's title, search bar, and surrounding chrome as outside the table pattern. Right-align money, show currency, and use text labels alongside status colours.

## Dialogs, details, and feedback

- **Form dialog** — `b6b4346a8d96530ba9bfc9ab67de40f1.webp` guides the compact form, grouped fields, and clear footer actions.
- **Focused prompt** — `862dba8d2a0659b49690946735e12fff.webp` guides the centred illustration, short explanation, primary action, and secondary dismiss action.
- **Access and selection dialog** — `original-ed927c88ca310183edb97c52719a49a2.webp` guides the compact list, per-row controls, and separated footer.
- **Upload dialog** — `original-08488d0f9a87b84a0dcb28fa0f98e660.webp` guides the drop zone, optional instructions, and footer.
- **Record details** — use a centred shadcn/ui Dialog for detail views. Adapt the content order from `original-bb9acefc9905197312345a57ad5ca54c.webp`: title and status, label/value rows, summary, then timeline or related records in a scrollable body. Keep this as a modal, with the table context visible behind it. Give dialogs a bounded height, keyboard focus management, and a clear close action.
- **Progressive flows** — `4dda84a91a3ecaf47d2c21268137e8c7.webp` guides task lists and progress indicators when a flow has meaningful steps.
- **Toast** — use React Hot Toast and `be8ed8212c74b9073108ff36bd5b3cfe.webp` for the compact surface, icon, concise message, and optional action or dismiss control. Theme the toast with the same tokens. Keep validation close to its fields.
- Cash pickup actions retain separate **Claim pickup** and **Confirm cash handed over** controls and show the claim and branch before staff act.

## First Claude checkpoints

1. Build the shared sidebar layout and navigation header. Review desktop and mobile screenshots in light and dark mode before building Overview.
2. Build Overview with sample data. Review the KPI hierarchy, ApexCharts, and the table against their assigned references in both themes and at mobile width. Reuse those approved components for subsequent pages.
3. Follow the global Claude instructions for shadcn/ui, Tailwind, and state conventions. Use Zustand for shared UI state where needed. When API wiring starts, use TanStack Query for server state and Axios for HTTP, and follow the existing endpoint review process.
