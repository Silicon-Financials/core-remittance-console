import { Icon, TONE, type IconProps } from "./icon";

export const CreatedIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="12" cy="12" r="8.5" {...TONE} />
    <path d="M12 7.5V12l3 2" />
  </Icon>
);

// Rays of different lengths: a state in motion.
export const StatusIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <circle cx="12" cy="12" r="3" {...TONE} />
    <path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18" />
  </Icon>
);

export const ReferenceIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M9.5 4 7.5 20M16.5 4l-2 16M4.5 9h16M3.5 15h16" />
  </Icon>
);

// A bank front: where the money comes from.
export const FundingIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M12 3.5 20 8v1.5H4V8z" {...TONE} />
    <path d="M6 12.5v5M10 12.5v5M14 12.5v5M18 12.5v5M3.5 20.5h17" />
  </Icon>
);

export const IdCardIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <rect x="3" y="5.5" width="18" height="13" rx="2.5" {...TONE} />
    <circle cx="8.5" cy="11" r="2" />
    <path d="M5.8 15.5c.5-1.3 1.5-2 2.7-2s2.2.7 2.7 2M14 10h4M14 13.5h3" />
  </Icon>
);

export const SelfieIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2" />
    <circle cx="12" cy="10.5" r="3" {...TONE} />
    <path d="M7.5 17.5c.9-1.8 2.5-2.7 4.5-2.7s3.6.9 4.5 2.7" />
  </Icon>
);

export const CertificateIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M14 3.5H7a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h4" />
    <path d="M14 3.5 18.5 8v2.5M14 3.5V8h4.5M8.5 11h5M8.5 14h3" />
    <circle cx="16.5" cy="16" r="3" {...TONE} />
    <path d="m15 18.7-.5 2.3 2-1 2 1-.5-2.3" />
  </Icon>
);
