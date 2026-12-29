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
    const step = firstItem ? firstItem.getBoundingClientRect().width + 20 : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  if (products.length === 0) return null;

  return (
    <div className="group relative">
      {/* Left Arrow */}
      {canPrev && (
        <button
          type="button"
          onClick={() => scrollByStep(-1)}
          aria-label="Previous products"
          className="absolute left-1.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-lg backdrop-blur-sm transition hover:bg-slate-50 sm:-left-3 sm:h-10 sm:w-10 lg:-left-4"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
      )}

      {/* Right Arrow */}
      {canNext && (
        <button
          type="button"
          onClick={() => scrollByStep(1)}
          aria-label="Next products"
          className="absolute right-1.5 top-1/2 z-20 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white/95 text-slate-800 shadow-lg backdrop-blur-sm transition hover:bg-slate-50 sm:-right-3 sm:h-10 sm:w-10 lg:-right-4"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
      )}

      {/* Scrollable Snap Track */}
      <div
        ref={trackRef}
        onScroll={updateScrollButtons}
        className="no-scrollbar flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-smooth pb-2 pt-1"
      >
        {products.map((product) => (
          <div
            key={product.id}
            className="w-full shrink-0 snap-center sm:w-[calc(50%-10px)] sm:snap-start lg:w-[calc(25%-15px)]"
          >
            <ProductCard product={product} />
          </div>
        ))}
      </div>
    </div>
  );
}
