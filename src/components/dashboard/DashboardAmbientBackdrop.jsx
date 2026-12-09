import { motion } from 'framer-motion';
import { useTheme } from '@/hooks/useTheme';

/**
 * Refined SaaS ambient micro-animation backdrop for dashboards.
 * Uses subtle breathing gradient orbs + delicate drifting architectural grid
 * without heavy or distracting 3D wireframes behind data tables & charts.
 */
export default function DashboardAmbientBackdrop() {
  const { isDark } = useTheme();

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Subtle architectural dot-grid */}
      <div
        className={`absolute inset-0 transition-opacity duration-500 ${
          isDark ? 'opacity-[0.14]' : 'opacity-[0.22]'
        }`}
        style={{
          backgroundImage: isDark
            ? 'radial-gradient(rgba(248, 250, 252, 0.28) 1px, transparent 1px)'
            : 'radial-gradient(rgba(15, 23, 42, 0.14) 1px, transparent 1px)',
          backgroundSize: '26px 26px',
        }}
      />

      {/* Primary slow-breathing aurora glow (top-right) */}
      <motion.div
        animate={{
          x: [0, 28, -14, 0],
          y: [0, -22, 18, 0],
          scale: [1, 1.08, 0.96, 1],
        }}
        transition={{
          duration: 16,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`absolute -right-28 -top-28 h-[440px] w-[440px] rounded-full blur-3xl ${
          isDark ? 'bg-brand-primary/15' : 'bg-brand-primary/10'
        }`}
      />

      {/* Secondary warm amber accent glow (bottom-left) */}
      <motion.div
        animate={{
          x: [0, -24, 16, 0],
          y: [0, 20, -16, 0],
          scale: [1, 0.94, 1.06, 1],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`absolute -bottom-36 left-1/4 h-[380px] w-[380px] rounded-full blur-3xl ${
          isDark ? 'bg-amber-500/10' : 'bg-amber-400/12'
        }`}
      />

      {/* Subtle sweeping light beam */}
      <motion.div
        animate={{
          opacity: [0.15, 0.35, 0.15],
          x: ['-12%', '12%', '-12%'],
        }}
        transition={{
          duration: 14,
          repeat: Infinity,
          ease: 'easeInOut',
        }}
        className={`absolute left-1/3 top-1/4 h-72 w-96 rounded-full blur-3xl ${
          isDark ? 'bg-sky-500/10' : 'bg-sky-400/10'
        }`}
      />
    </div>
  );
}
