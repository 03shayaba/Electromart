import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { getCategoryFallback } from '../services/mockData';
import TiltCard3D from './TiltCard3D';

const CATEGORY_SLIDE_INTERVAL_MS = 2500;

function formatCategoryTitle(name = '') {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export default function CategoryCard({ category, images = [], productCount }) {
  const slideImages = useMemo(() => {
    const unique = [...new Set([category.image, ...images].filter(Boolean))];
    return unique.length > 0 ? unique : [getCategoryFallback(category.slug)];
  }, [category.image, category.slug, images]);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (slideImages.length <= 1) return;

    const tick = () => {
      if (!document.hidden) {
        setActiveIndex((prev) => (prev + 1) % slideImages.length);
      }
    };

    const timer = setInterval(tick, CATEGORY_SLIDE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [slideImages.length]);

  const safeIndex = activeIndex >= slideImages.length ? 0 : activeIndex;
  const displayName = formatCategoryTitle(category.name);

  return (
    <Link
      to={`/products?category=${category.slug}`}
      className="group block focus:outline-none"
      aria-label={`Browse ${displayName}`}
    >
      <TiltCard3D className="rounded-3xl">
        <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
          {slideImages.map((src, idx) => (
            <img
              key={`${category.slug}-${src}`}
              src={src}
              alt={displayName}
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = getCategoryFallback(category.slug);
              }}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out group-hover:scale-105 ${
                idx === safeIndex ? 'opacity-100' : 'pointer-events-none opacity-0'
              }`}
            />
          ))}

          {/* Smooth bottom scrim for sharp readable typography */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent" />

          {/* Bottom Overlay: Title + Count + Arrow Circle */}
          <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-3 p-5 sm:p-6">
            <div className="min-w-0 text-white">
              <h3 className="truncate text-xl font-extrabold tracking-tight sm:text-2xl">
                {displayName}
              </h3>
              {typeof productCount === 'number' && (
                <p className="mt-0.5 text-xs font-medium text-slate-200">
                  {productCount} {productCount === 1 ? 'Product' : 'Products'}
                </p>
              )}
            </div>

            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white text-slate-900 shadow-md transition-transform duration-300 group-hover:translate-x-1">
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </div>
      </TiltCard3D>
    </Link>
  );
}
