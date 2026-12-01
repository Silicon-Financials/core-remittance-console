// What the console produces, shown as the paper it ends up on: one transfer, quote to cash in hand.
const LINES = [
  { label: "Sent from", value: "London, United Kingdom" },
  { label: "Amount sent", value: "£250.00" },
  { label: "Fee", value: "£2.49" },
  { label: "Rate", value: "1 GBP = 90.80 GMD" },
  { label: "Paid out at", value: "Serrekunda Market" },
];

// The torn bottom edge: a row of paper-coloured half circles hanging off the receipt.
const TORN_EDGE = "radial-gradient(circle at 7px 0, #f7f5f0 6px, transparent 6.5px) 0 0 / 14px 8px repeat-x";

export function ReceiptShowcase() {
  return (
    <div className="flex flex-col items-center gap-10">
      <div className="w-[340px] -rotate-2 drop-shadow-[0_30px_40px_rgb(0_0_0/0.45)]">
        <div className="rounded-t-md bg-[#f7f5f0] px-7 pt-7 pb-6 font-mono text-[12px] text-[#1b1b18]">
          <div className="flex items-center justify-between">
            <span className="font-sans text-[15px] font-semibold tracking-tight">Gomindz</span>
            <span className="text-[10px] tracking-widest text-[#77756d] uppercase">Transfer receipt</span>
          </div>
          <p className="mt-1 text-[10px] text-[#77756d]">REF GMZ-7F3K-21 · 01 DEC 2026 14:02</p>

          <dl className="mt-6 flex flex-col gap-2.5">
            {LINES.map((line) => (
              <div key={line.label} className="flex items-baseline gap-2">
                <dt className="text-[#77756d]">{line.label}</dt>
                {/* Dotted leader between label and value, as on a till receipt. */}
                <span aria-hidden className="flex-1 border-b border-dotted border-[#c9c6bc]" />
                <dd>{line.value}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-6 border-t border-dashed border-[#c9c6bc] pt-5">
            <p className="text-[10px] tracking-widest text-[#77756d] uppercase">Recipient gets</p>
            <p className="mt-1 font-sans text-[30px] leading-none font-semibold tracking-tight">GMD 22,700.00</p>
            <p className="mt-3 flex items-center gap-1.5 text-[11px]">
              <span className="size-1.5 rounded-full bg-emerald-600" />Paid out · ID checked
            </p>
          </div>
        </div>
        <div aria-hidden className="h-2" style={{ background: TORN_EDGE }} />
      </div>

      <div className="max-w-[340px] text-center">
        <p className="text-lg leading-snug font-medium text-white">Every transfer, from quote to cash in hand, on one record.</p>
        <p className="mt-2 text-sm text-white/55">Collections, payouts, settlement and the books, for bureaus sending money home to The Gambia.</p>
      </div>
    </div>
  );
}
