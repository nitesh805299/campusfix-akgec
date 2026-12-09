import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { MapPin } from 'lucide-react';
import { AKGEC_CAMPUS_SLIDES } from '@/assets/campus';

const SLIDE_INTERVAL_MS = 2800;

export default function CampusBackgroundCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % AKGEC_CAMPUS_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  const currentSlide = AKGEC_CAMPUS_SLIDES[activeIndex];

  return (
    <div className="fixed inset-0 z-0 overflow-hidden bg-slate-950">
      <AnimatePresence mode="sync">
        <motion.div
          key={currentSlide.id}
          initial={{ opacity: 0, scale: 1.09 }}
          animate={{ opacity: 1, scale: 1.01 }}
          exit={{ opacity: 0 }}
          transition={{
            opacity: { duration: 1.05, ease: 'easeInOut' },
            scale: { duration: 3.4, ease: 'easeOut' },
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

      {/* Multi-layered dark readability overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950/85 via-slate-950/65 to-slate-900/80 dark:from-slate-950/90 dark:via-slate-950/75 dark:to-black/85" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(158,27,50,0.22),transparent_55%)]" />

      {/* Subtle bottom-left AKGEC landmark indicator */}
      <div className="pointer-events-auto fixed bottom-4 left-4 z-20 hidden max-w-[330px] items-center gap-3 rounded-2xl border border-white/15 bg-slate-950/70 px-4 py-2.5 text-white shadow-xl backdrop-blur-md lg:flex">
        <MapPin className="h-4 w-4 shrink-0 text-amber-400" />
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold">{currentSlide.title}</p>
          <p className="truncate text-[11px] text-slate-300">{currentSlide.subtitle}</p>
        </div>
        <div className="ml-2 flex items-center gap-1.5">
          {AKGEC_CAMPUS_SLIDES.map((slide, idx) => (
            <button
              key={slide.id}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`View ${slide.title}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx === activeIndex ? 'w-5 bg-amber-400' : 'w-1.5 bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
