import { useId, type ReactNode } from "react";

// Drawn on a 24 × 24 square and clipped to a circle; proportions are simplified to read at icon size.
const FLAGS: Record<string, ReactNode> = {
  GM: (
    <>
      <rect width="24" height="8" fill="#CE1126" />
      <rect y="8" width="24" height="8" fill="#FFFFFF" />
      <rect y="9.3" width="24" height="5.4" fill="#0C1C8C" />
      <rect y="16" width="24" height="8" fill="#3A7728" />
    </>
  ),
  SN: (
    <>
      <rect width="8" height="24" fill="#00853F" />
      <rect x="8" width="8" height="24" fill="#FDEF42" />
      <rect x="16" width="8" height="24" fill="#E31B23" />
      <path d="M12 8.6l.8 2.4h2.5l-2 1.5.8 2.4-2.1-1.5-2.1 1.5.8-2.4-2-1.5h2.5z" fill="#00853F" />
    </>
  ),
  GB: (
    <>
      <rect width="24" height="24" fill="#012169" />
      <path d="M0 0 24 24M24 0 0 24" stroke="#FFFFFF" strokeWidth="5" />
      <path d="M0 0 24 24M24 0 0 24" stroke="#C8102E" strokeWidth="1.6" />
      <path d="M12 0v24M0 12h24" stroke="#FFFFFF" strokeWidth="8" />
      <path d="M12 0v24M0 12h24" stroke="#C8102E" strokeWidth="4.6" />
    </>
  ),
  US: (
    <>
      <rect width="24" height="24" fill="#FFFFFF" />
      {[0, 2, 4, 6, 8, 10, 12].map((stripe) => <rect key={stripe} y={(stripe * 24) / 13} width="24" height={24 / 13} fill="#B22234" />)}
      <rect width="11.5" height="12.9" fill="#3C3B6E" />
      {[2.5, 5.75, 9].flatMap((x) => [2.6, 6.45, 10.3].map((y) => <circle key={`${x}-${y}`} cx={x} cy={y} r="0.8" fill="#FFFFFF" />))}
    </>
  ),
  SE: (
    <>
      <rect width="24" height="24" fill="#006AA7" />
      <rect x="7" width="3.6" height="24" fill="#FECC00" />
      <rect y="10.2" width="24" height="3.6" fill="#FECC00" />
    </>
  ),
  DE: (
    <>
      <rect width="24" height="8" fill="#000000" />
      <rect y="8" width="24" height="8" fill="#DD0000" />
      <rect y="16" width="24" height="8" fill="#FFCE00" />
    </>
  ),
  ES: (
    <>
      <rect width="24" height="24" fill="#AA151B" />
      <rect y="6" width="24" height="12" fill="#F1BF00" />
    </>
  ),
};

interface CountryFlagProps {
  country: string;
  className?: string;
}

/** A round flag; a country without a drawing shows its ISO code instead. */
export function CountryFlag({ country, className = "size-6" }: CountryFlagProps) {
  const clipId = useId();
  const flag = FLAGS[country];

  if (!flag) {
    return (
      <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-muted text-[9px] font-semibold text-muted-foreground ${className}`}>
        {country}
      </span>
    );
  }

  return (
    <svg viewBox="0 0 24 24" className={`shrink-0 ${className}`} role="img" aria-label={country}>
      <clipPath id={clipId}><circle cx="12" cy="12" r="12" /></clipPath>
      <g clipPath={`url(#${clipId})`}>{flag}</g>
      <circle cx="12" cy="12" r="11.5" fill="none" className="stroke-foreground/15" />
    </svg>
  );
}
