import { Icon, TONE, type IconProps } from "./icon";

// Two places joined by a curved lane.
export const CorridorsIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="5.5" cy="18" r="2.5" {...TONE} />
    <circle cx="18.5" cy="6" r="2.5" {...TONE} />
    <path d="M8 18h7.5a3 3 0 0 0 0-6h-7a3 3 0 0 1 0-6H16" />
  </Icon>
);

export const PricingIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M3.5 12.2V5.5a2 2 0 0 1 2-2h6.7a2 2 0 0 1 1.4.6l6.3 6.3a2 2 0 0 1 0 2.8l-6.7 6.7a2 2 0 0 1-2.8 0l-6.3-6.3a2 2 0 0 1-.6-1.4z" {...TONE} />
    <circle cx="8" cy="8" r="1.25" />
    <path d="m11.5 15.5 4-4" />
  </Icon>
);

// A dial held short of its maximum.
export const CurrencyLimitsIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M5.6 18.5a8.5 8.5 0 1 1 12.8 0" />
    <path d="M8.5 16a5 5 0 1 1 7 0z" {...TONE} stroke="none" />
    <path d="m12 13 3.5-4" />
    <circle cx="12" cy="13" r="1.25" fill="currentColor" stroke="none" />
    <path d="M8.5 19.5h7" />
  </Icon>
);

export const PartnerConnectionsIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="m8 10 6 6-1.7 1.7a4.24 4.24 0 0 1-6-6z" {...TONE} />
    <path d="m10 8 6 6 1.7-1.7a4.24 4.24 0 0 0-6-6z" />
    <path d="M6.3 17.7 3.5 20.5M17.7 6.3l2.8-2.8" />
  </Icon>
);

// A shopfront with an awning: a counter customers walk up to.
export const BranchesIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M5.3 4h13.4l1.8 5a2.83 2.83 0 0 1-5.66 0 2.83 2.83 0 0 1-5.68 0A2.83 2.83 0 0 1 3.5 9z" {...TONE} />
    <path d="M5 12v6.5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V12M10 20.5v-4a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1v4" />
  </Icon>
);

// A person on a staff badge, lanyard slot at the top.
export const StaffIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <rect x="5" y="5.5" width="14" height="15" rx="2.5" />
    <path d="M9.5 5.5V4.3a.8.8 0 0 1 .8-.8h3.4a.8.8 0 0 1 .8.8v1.2" />
    <circle cx="12" cy="11" r="2.25" {...TONE} />
    <path d="M8.3 17.5c.5-1.9 1.9-2.9 3.7-2.9s3.2 1 3.7 2.9z" {...TONE} />
  </Icon>
);

export const InvitationsIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M20.5 11.5V7.5a2 2 0 0 0-2-2h-13a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h6" />
    <path d="M3.8 7.2 11 12a1.8 1.8 0 0 0 2 0l7.2-4.8c-.3-1-1-1.7-1.7-1.7h-13c-.8 0-1.5.7-1.7 1.7z" {...TONE} />
    <path d="M18 14.5v6M15 17.5h6" />
  </Icon>
);

export const VerificationIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="m12 3.5 7 2.5v5.2c0 4.3-2.8 7.5-7 9.3-4.2-1.8-7-5-7-9.3V6z" {...TONE} />
    <path d="m9 12 2.2 2.2 3.9-4.3" />
  </Icon>
);

// A written record with a clock on it: who did what, when.
export const AuditLogIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M18.5 9.5v-4a2 2 0 0 0-2-2h-10a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h4M8 8h7M8 11.5h4M8 15h2" />
    <circle cx="16.5" cy="16.5" r="4" {...TONE} />
    <path d="M16.5 14.5v2.2l1.4.9" />
  </Icon>
);

// Two buildings of different heights: the bureaus on the platform.
export const BureausIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M4.5 20.5V6a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v14.5z" {...TONE} />
    <path d="M13.5 10.5h4a2 2 0 0 1 2 2v8M3 20.5h18M7.7 8.5h2.6M7.7 12h2.6M7.7 15.5h2.6M16.5 14.5h.1M16.5 17.5h.1" />
  </Icon>
);
