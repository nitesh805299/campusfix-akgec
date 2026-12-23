/**
 * Clean typographic CF monogram + bold CampusFix wordmark.
 * Zero novelty icons or decorative dots — engineered for institutional authority.
 */
export default function BrandLogo({ onLightSurface = false, compact = false }) {
  return (
    <div className="inline-flex items-center gap-3 select-none">
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-primary font-display text-sm font-bold tracking-tighter text-white shadow-sm ring-1 ring-black/10 dark:ring-white/15">
        CF
      </div>
      <div className="leading-none">
        <div className="flex items-center gap-2">
          <span
            className={`font-display text-[17px] font-bold tracking-tight ${
              onLightSurface ? 'text-zinc-950 dark:text-white' : 'text-white'
            }`}
          >
            CampusFix
          </span>
          <span
            className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold uppercase tracking-widest ${
              onLightSurface
                ? 'border-zinc-300 bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300'
                : 'border-white/20 bg-white/10 text-zinc-200'
            }`}
          >
            AKGEC
          </span>
        </div>
        {!compact && (
          <p
            className={`mt-1 text-[11px] font-medium ${
              onLightSurface ? 'text-zinc-500 dark:text-zinc-400' : 'text-zinc-300/85'
            }`}
          >
            Ajay Kumar Garg Engineering College · Ghaziabad
          </p>
        )}
      </div>
    </div>
  );
}
