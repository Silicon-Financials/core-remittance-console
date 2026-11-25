import { Icon, TONE, type IconProps } from "./icon";

// Awaiting funding: sand still in the top of the glass.
export const AwaitingIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M6.5 3.5h11M6.5 20.5h11M7.5 3.5v3c0 2.5 4.5 3.5 4.5 5.5s-4.5 3-4.5 5.5v3" />
    <path d="M16.5 3.5v3c0 2.5-4.5 3.5-4.5 5.5s4.5 3 4.5 5.5v3" />
    <path d="M8.5 7.5h7c-.8 1.5-3.5 2.6-3.5 4.5 0-1.9-2.7-3-3.5-4.5z" {...TONE} stroke="none" />
  </Icon>
);

export const ExceptionIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <path d="M10.3 4.5 3.2 17a2 2 0 0 0 1.7 3h14.2a2 2 0 0 0 1.7-3L13.7 4.5a2 2 0 0 0-3.4 0z" {...TONE} />
    <path d="M12 9.5v4M12 16.7v.1" />
  </Icon>
);

export const DailyVolumeIcon = ({ className }: IconProps) => (
  <Icon className={className}>
    <rect x="3.5" y="12" width="4.5" height="8.5" rx="1.5" />
    <rect x="9.75" y="3.5" width="4.5" height="17" rx="1.5" {...TONE} />
    <rect x="16" y="8" width="4.5" height="12.5" rx="1.5" />
  </Icon>
);
