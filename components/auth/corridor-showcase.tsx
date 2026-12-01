import { arcFor, DESTINATION, MAP_HEIGHT, MAP_WIDTH, ORIGINS } from "./corridor-map";

// One picture: the dot map (a mask, coloured by the theme) with the corridors drawn over it.
// "slice" keeps the 4:5 drawing covering the panel, anchored to the top where the map is.
export function CorridorShowcase() {
  return (
    <div className="relative h-full w-full">
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} preserveAspectRatio="xMidYMin slice" className="absolute inset-0 size-full" aria-hidden>
        <defs>
          <mask id="land-dots">
            <image href="/auth/map-dots.png" width={MAP_WIDTH} height={MAP_HEIGHT} />
          </mask>
          {/* Ids by index: an id with a space (New York) breaks url(#…) references. */}
          {ORIGINS.map(({ city, at }, index) => (
            <linearGradient key={city} id={`route-${index}`} gradientUnits="userSpaceOnUse" x1={at.x} y1={at.y} x2={DESTINATION.x} y2={DESTINATION.y}>
              <stop offset="0" stopColor="var(--series-1)" stopOpacity="0.25" />
              <stop offset="1" stopColor="var(--series-2)" />
            </linearGradient>
          ))}
        </defs>

        <rect width={MAP_WIDTH} height={MAP_HEIGHT} mask="url(#land-dots)" className="fill-primary/30 dark:fill-primary/40" />

        {ORIGINS.map(({ city, at }, index) => {
          const { path } = arcFor(at);
          return (
            <g key={city}>
              <path d={path} fill="none" stroke={`url(#route-${index})`} strokeWidth="3" strokeLinecap="round" />
              {/* A dot travels each route toward Banjul, each starting at a different moment. */}
              <circle r="6" className="fill-series-2 motion-reduce:hidden">
                <animateMotion dur="4.5s" begin={`${index * 0.9}s`} repeatCount="indefinite" path={path} keyPoints="0;1" keyTimes="0;1" calcMode="spline" keySplines="0.4 0 0.2 1" />
                <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.8;1" dur="4.5s" begin={`${index * 0.9}s`} repeatCount="indefinite" />
              </circle>
              <circle cx={at.x} cy={at.y} r="9" className="fill-background" />
              <circle cx={at.x} cy={at.y} r="6" className="fill-series-1" />
            </g>
          );
        })}

        {ORIGINS.filter((origin) => origin.currency).map(({ city, at, currency }) => {
          const { chip } = arcFor(at);
          return (
            <g key={`chip-${city}`} transform={`translate(${chip.x} ${chip.y})`}>
              <rect x="-50" y="-24" width="100" height="48" rx="24" className="fill-background/80 stroke-primary/20" strokeWidth="2" />
              <text textAnchor="middle" dominantBaseline="central" className="fill-foreground text-[24px] font-semibold tracking-wide">{currency}</text>
            </g>
          );
        })}

        <g transform={`translate(${DESTINATION.x} ${DESTINATION.y})`}>
          <circle r="34" className="origin-center animate-ping fill-series-2/25 [animation-duration:2.4s] [transform-box:fill-box] motion-reduce:animate-none" />
          <circle r="16" className="fill-background" />
          <circle r="11" className="fill-series-2" />
        </g>
      </svg>

      <div className="absolute inset-x-0 bottom-0 p-10 xl:p-14">
        <h2 className="max-w-[440px] text-[40px] leading-[1.05] font-semibold tracking-tight">
          Money sent home,
          <br />
          <span className="text-primary">accounted for.</span>
        </h2>
        <p className="mt-4 max-w-[440px] text-[15px] leading-relaxed text-muted-foreground">
          Quotes, collections, payouts and settlement for bureaus sending money to The Gambia, in one console.
        </p>
      </div>
    </div>
  );
}
