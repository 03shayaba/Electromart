import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getCategoryFallback } from '../services/mockData';

const SLIDE_INTERVAL_MS = 2000;

export default function HeroSlider({ slides = [] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const timerRef = useRef(null);
  const touchStartX = useRef(null);

  const count = slides.length;

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    if (count <= 1 || document.hidden) return;
    timerRef.current = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, SLIDE_INTERVAL_MS);
  }, [count, stopTimer]);

  useEffect(() => {
    startTimer();
    const handleVisibility = () => {
      if (document.hidden) {
        stopTimer();
      } else {
        startTimer();
      }
    };
    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      stopTimer();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [startTimer, stopTimer]);

  const goToSlide = (idx) => {
    setActiveIndex(idx);
    startTimer();
  };

  const handlePrev = () => {
    if (count <= 1) return;
    goToSlide((activeIndex - 1 + count) % count);
  };

  const handleNext = () => {
    if (count <= 1) return;
    goToSlide((activeIndex + 1) % count);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current === null || count <= 1) return;
    const delta = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 45) {
      const next =
        delta < 0 ? (activeIndex + 1) % count : (activeIndex - 1 + count) % count;
      goToSlide(next);
    }
  };

  if (count === 0) return null;

  const safeIndex = activeIndex >= count ? 0 : activeIndex;

  return (
    <section
      className="w-full bg-surface-bg px-3 pt-3 sm:px-6 sm:pt-4 lg:px-8"
      aria-roledescription="carousel"
      aria-label="Featured banners"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="group relative mx-auto w-full max-w-[1440px] overflow-hidden rounded-2xl border border-surface-border bg-[#EFECE6] shadow-md sm:rounded-3xl">
        {/* Responsive natural aspect-ratio stage — balanced across desktop, tablet & mobile */}
        <div className="relative aspect-[16/9] w-full sm:aspect-[16/8] lg:aspect-[16/7] xl:max-h-[560px]">
          {slides.map((slide, idx) => {
            const isActive = idx === safeIndex;

            return (
              <div
                key={slide.id}
                aria-hidden={!isActive}
                className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
                  isActive ? 'z-10 opacity-100' : 'pointer-events-none z-0 opacity-0'
                }`}
              >
                <img
                  src={slide.image}
                  alt={slide.title || 'BHOOMIMART Banner'}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getCategoryFallback(slide.linkedCategory);
                  }}
                  className="block h-full w-full object-cover object-center"
                />
              </div>
            );
          })}

          {/* Subtle Prev/Next Arrows — visible on hover */}
          {count > 1 && (
            <>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/85 text-brand-600 opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 hover:bg-white group-hover:opacity-100 focus-visible:opacity-100 sm:left-4 sm:h-10 sm:w-10"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/60 bg-white/85 text-brand-600 opacity-0 shadow-sm backdrop-blur-sm transition-all duration-300 hover:bg-white group-hover:opacity-100 focus-visible:opacity-100 sm:right-4 sm:h-10 sm:w-10"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
