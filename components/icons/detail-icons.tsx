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
