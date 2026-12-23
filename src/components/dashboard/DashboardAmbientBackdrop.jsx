import { useTheme } from '@/hooks/useTheme';

/**
 * Subtle architectural grid & soft institutional vignette for dashboards.
 * Keeps data tables, charts, and typography crisp without visual noise.
 */
export default function DashboardAmbientBackdrop() {
  const { isDark } = useTheme();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <div
        className={`absolute inset-0 ${isDark ? 'opacity-[0.07]' : 'opacity-[0.14]'}`}
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(255, 255, 255, 0.35) 1px, transparent 1px)'
            : 'radial-gradient(rgba(24, 24, 27, 0.16) 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />
      <div
        className={`absolute -top-40 right-0 h-96 w-96 rounded-full blur-3xl ${
          isDark ? 'bg-brand-primary/10' : 'bg-brand-primary/5'
        }`}
      />
    </div>
  );
}
