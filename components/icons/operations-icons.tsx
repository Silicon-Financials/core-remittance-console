import { Icon, TONE, type IconProps } from "./icon";

// Four panels of different heights: an overview, not a list.
export const OverviewIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <rect x="3.5" y="3.5" width="7" height="9.5" rx="2" {...TONE} />
    <rect x="13.5" y="3.5" width="7" height="5" rx="2" />
    <rect x="3.5" y="16" width="7" height="4.5" rx="2" />
    <rect x="13.5" y="11.5" width="7" height="9" rx="2" {...TONE} />
  </Icon>
);

// Rising bars under a trend line: how the business is doing over time.
export const AnalyticsIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <rect x="4" y="14" width="3.5" height="6.5" rx="1.2" {...TONE} />
    <rect x="10.25" y="10.5" width="3.5" height="10" rx="1.2" {...TONE} />
    <rect x="16.5" y="7" width="3.5" height="13.5" rx="1.2" {...TONE} />
    <path d="M4 9.5 9 5.5l4 2.5 7-4.5" />
  </Icon>
);

// A coin leaving one side and arriving at the other.
export const TransfersIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="7" cy="7.5" r="3.5" {...TONE} />
    <circle cx="17" cy="16.5" r="3.5" />
    <path d="M13.5 5h3.2a2.8 2.8 0 0 1 2.8 2.8v1.7m-2-1.8 2 2 2-2" />
    <path d="M10.5 19H7.3a2.8 2.8 0 0 1-2.8-2.8v-1.7m2 1.8-2-2-2 2" />
  </Icon>
);

// A banknote lowered into an open hand.
export const CashPickupIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <rect x="6" y="3.5" width="13" height="8" rx="2" {...TONE} />
    <circle cx="12.5" cy="7.5" r="1.6" />
    <path d="M3 14.5v6M3 15.5h3.4c.9 0 1.7.3 2.4.8l1 .7h2.7a1.5 1.5 0 0 1 0 3H9.5" />
    <path d="m13.9 18.6 4.6-2.5a1.5 1.5 0 0 1 1.5 2.6l-5 2.5a4 4 0 0 1-2.8.3L3 19.5" />
  </Icon>
);

export const CustomersIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="9" cy="8" r="3.25" {...TONE} />
    <path d="M3 19.5c.5-3.4 2.9-5.3 6-5.3s5.5 1.9 6 5.3" {...TONE} />
    <path d="M15.2 5.1a3.1 3.1 0 0 1 0 5.8M17.5 14.6c1.9.7 3.1 2.4 3.5 4.9" />
  </Icon>
);

// An identity card with a check stamped on its corner.
export const KycReviewIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M20.5 11V7a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2v9.5a2 2 0 0 0 2 2H11" />
    <circle cx="8.5" cy="10" r="1.75" {...TONE} />
    <path d="M5.8 15.3c.4-1.4 1.4-2.1 2.7-2.1s2.3.7 2.7 2.1M14 9h3.5" />
    <circle cx="17" cy="17" r="4" {...TONE} />
    <path d="m15.4 17.1 1.2 1.2 2.1-2.4" />
  </Icon>
);

// An open book ruled on both pages: double entry.
export const LedgerIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M12 6.5C10.2 5.2 7.5 4.7 4 5v13c3.5-.3 6.2.2 8 1.5z" {...TONE} />
    <path d="M12 6.5c1.8-1.3 4.5-1.8 8-1.5v13c-3.5-.3-6.2.2-8 1.5z" />
    <path d="M14.7 10c.8-.2 1.6-.4 2.6-.4M14.7 13.5c.8-.2 1.6-.4 2.6-.4" />
  </Icon>
);

// A tank drawn part-full: the float available to pay out.
export const LiquidityIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M12 3.5c3.6 3.9 6 7 6 10.3a6 6 0 0 1-12 0c0-3.3 2.4-6.4 6-10.3z" />
    <path d="M6.2 13c1.9-1.2 3.8-1.2 5.8 0s3.9 1.2 5.8 0c.1 4-2.4 6.8-5.8 6.8S6.1 17 6.2 13z" {...TONE} stroke="none" />
    <path d="M6.2 13c1.9-1.2 3.8-1.2 5.8 0s3.9 1.2 5.8 0" />
  </Icon>
);

// Two parties' positions netting into one payment.
export const SettlementIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="5.5" cy="6" r="2.5" {...TONE} />
    <circle cx="5.5" cy="18" r="2.5" {...TONE} />
    <path d="M8 6h1.5a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3H8M12.5 12H20m-2.7-2.7L20 12l-2.7 2.7" />
  </Icon>
);

// Two statements overlapping, matched where they meet.
export const ReconciliationIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M15.5 8.5v-3a2 2 0 0 0-2-2h-8a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h3" />
    <rect x="8.5" y="8.5" width="12" height="12" rx="2" {...TONE} />
    <path d="m11.8 14.7 1.9 1.9 3.6-4" />
  </Icon>
);
