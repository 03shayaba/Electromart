import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ProductCard from './ProductCard';

export default function ProductSlider({ products = [] }) {
  const trackRef = useRef(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const updateScrollButtons = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
  }, []);

  useEffect(() => {
    updateScrollButtons();
    window.addEventListener('resize', updateScrollButtons);
    return () => window.removeEventListener('resize', updateScrollButtons);
  }, [products.length, updateScrollButtons]);

  const scrollByStep = (direction) => {
    const el = trackRef.current;
    if (!el) return;
    const firstItem = el.firstElementChild;
    const gap = window.innerWidth < 640 ? 12 : 20;
    const step = firstItem ? firstItem.getBoundingClientRect().width + gap : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (products.length === 0) return null;

  return (
    <div className="group relative">
      {/* Desktop / Tablet Floating Edge Arrows (outside cards — zero overlap) */}
      <button
        type="button"
        disabled={!canPrev}
        onClick={() => scrollByStep(-1)}
        aria-label="Previous products"
        className="absolute -left-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-lg transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white sm:flex"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>

      <button
        type="button"
        disabled={!canNext}
        onClick={() => scrollByStep(1)}
        aria-label="Next products"
        className="absolute -right-4 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-lg transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-white sm:flex"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Scrollable Snap Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollButtons}
        className="no-scrollbar flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-smooth pb-2 pt-1 sm:gap-5"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-[calc(50%-6px)] shrink-0 snap-start sm:w-[calc(50%-10px)] lg:w-[calc(25%-15px)]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>

      {/* Mobile Compact Bottom Arrow Bar (Zero Overlap on Cards/Badges) */}
      <div className="mt-3 flex items-center justify-end gap-2 sm:hidden">
        <button
          type="button"
          disabled={!canPrev}
          onClick={() => scrollByStep(-1)}
          aria-label="Previous products"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          disabled={!canNext}
          onClick={() => scrollByStep(1)}
          aria-label="Next products"
          className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-800 shadow-sm transition active:scale-95 disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
