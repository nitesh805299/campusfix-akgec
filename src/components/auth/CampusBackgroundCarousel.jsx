import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AKGEC_CAMPUS_SLIDES } from '@/assets/campus';

const SLIDE_INTERVAL_MS = 4000;

export default function CampusBackgroundCarousel({ activeIndex: controlledIndex, onIndexChange }) {
  const [internalIndex, setInternalIndex] = useState(0);
  const activeIndex = controlledIndex !== undefined ? controlledIndex : internalIndex;

  useEffect(() => {
    if (controlledIndex !== undefined) return undefined;
    const timer = setInterval(() => {
      setInternalIndex((prev) => (prev + 1) % AKGEC_CAMPUS_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [controlledIndex]);

  const currentSlide = AKGEC_CAMPUS_SLIDES[activeIndex] || AKGEC_CAMPUS_SLIDES[0];

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-zinc-950">
      <AnimatePresence mode="sync">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, scale: 1.07 }}
          animate={{ opacity: 1, scale: 1.01 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 1.1, ease: 'easeInOut' },
            scale: { duration: 4.5, ease: 'easeOut' },
          }}
          className="absolute inset-0"
        >
          <img
            src={currentSlide.src}
            alt={currentSlide.title}
            className="h-full w-full object-cover object-center"
          />
        </motion.div>
      </AnimatePresence>

      {/* Architectural gradient scrim for clean contrast */}
      <div className="absolute inset-0 bg-gradient-to-r from-zinc-950/92 via-zinc-950/80 to-zinc-950/70" />
      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/90 via-transparent to-zinc-950/60" />

      {onIndexChange && (
        <span className="sr-only">{currentSlide.title}</span>
      )}
    </div>
  );
}
