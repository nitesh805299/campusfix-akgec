import { Wrench } from 'lucide-react';

export default function BrandLogo({ onLightSurface = false, compact = false }) {
  return (
    <div className="flex items-center gap-3 select-none">
      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-brand-primary to-rose-700 text-white shadow-lg shadow-brand-primary/30 ring-1 ring-white/25">
        <Wrench className="h-5 w-5" />
        <span className="absolute -bottom-1 -right-1 h-3 w-3 rounded-full border-2 border-slate-950 bg-amber-400" />
      </div>
      <div className="leading-tight">
        <div className="flex items-center gap-2">
          <span
            className={`font-display text-lg font-bold tracking-tight ${
              onLightSurface ? 'text-slate-900 dark:text-white' : 'text-white'
            }`}
          >
            Campus<span className="text-brand-primary">Fix</span>
          </span>
          <span className="rounded-md bg-brand-primary/20 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-rose-200 ring-1 ring-brand-primary/40">
            AKGEC
          </span>
        </div>
        {!compact && (
          <p
            className={`text-[11px] font-medium ${
              onLightSurface
                ? 'text-slate-600 dark:text-slate-300'
                : 'text-slate-300/90'
            }`}
          >
            Ajay Kumar Garg Engineering College · Ghaziabad
          </p>
        )}
      </div>
    </div>
  );
}
