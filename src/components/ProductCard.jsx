import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Star } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getCategoryFallback } from '../services/mockData';
import QuantityStepper from './QuantityStepper';
import TiltCard3D from './TiltCard3D';

const CATEGORY_BADGE_MAP = {
  electronics: 'text-blue-700 bg-blue-50 ring-1 ring-blue-100',
  electrical: 'text-amber-800 bg-amber-50 ring-1 ring-amber-100',
  furniture: 'text-emerald-800 bg-emerald-50 ring-1 ring-emerald-100',
};

export default function ProductCard({ product }) {
  const { toggleWishlist, isInWishlist } = useStore();
  const wishlisted = isInWishlist(product.id);
  const mrp = Number(product.mrp || 0);
  const price = Number(product.price || 0);
  const discount =
    typeof product.discount === 'number'
      ? product.discount
      : mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : 0;
  const rating = Number(product.rating || 0);
  const reviewCount = Number(product.reviewCount || 0);
  const fallback = getCategoryFallback(product.category);

  return (
    <TiltCard3D maxTilt={4} className="group flex h-full flex-col rounded-2xl">
      {/* Image Area */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-slate-50">
        <Link to={`/products/${product.id}`} className="block h-full w-full">
          <img
            src={product.image || fallback}
            alt={product.name}
            loading="lazy"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallback;
            }}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-105"
          />
        </Link>

        {/* Top Left Discount / Badge */}
        <div className="absolute left-2 top-2 flex flex-wrap gap-1 sm:left-3 sm:top-3 sm:gap-1.5">
          {discount > 0 && (
            <span className="rounded-md bg-rose-600 px-1.5 py-0.5 text-[10px] font-bold tracking-wide text-white shadow-sm sm:rounded-lg sm:px-2 sm:text-[11px]">
              {discount}% OFF
            </span>
          )}
          {product.badge && (
            <span className="hidden rounded-lg bg-navy-900/90 px-2 py-0.5 text-[11px] font-medium text-white shadow-sm backdrop-blur-sm sm:inline-block">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-full border border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-sm transition hover:scale-105 sm:right-3 sm:top-3 sm:h-8 sm:w-8 ${
            wishlisted ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-3.5 w-3.5 sm:h-4 sm:w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>

        {/* Compact Rating Pill (only when product has ratings) */}
        {reviewCount > 0 && (
          <div className="absolute bottom-2.5 left-3 inline-flex items-center gap-1 rounded-md bg-white/95 px-1.5 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm backdrop-blur-sm">
            <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
            <span>{rating.toFixed(1)}</span>
            <span className="font-medium text-slate-400">({reviewCount})</span>
          </div>
        )}
      </div>

      {/* Card Body */}
      <div className="flex min-w-0 flex-1 flex-col p-2.5 sm:p-3.5">
        {/* Category & Brand Row */}
        <div className="flex items-center justify-between gap-1.5 text-[9px] sm:gap-2 sm:text-[10px]">
          <span
            className={`truncate rounded px-1.5 py-0.5 font-bold uppercase tracking-wider sm:rounded-md sm:px-2 ${
              CATEGORY_BADGE_MAP[product.category] || 'text-slate-600 bg-slate-100'
            }`}
          >
            {product.categoryLabel || product.category}
          </span>
          {product.brand && (
            <span className="hidden truncate text-[11px] font-medium text-slate-400 sm:inline">
              {product.brand}
            </span>
          )}
        </div>

        {/* Title */}
        <Link
          to={`/products/${product.id}`}
          title={product.name}
          className="mt-1.5 truncate text-xs font-semibold leading-snug text-slate-900 transition-colors hover:text-blue-600 sm:text-sm"
        >
          {product.name}
        </Link>

        {product.subcategory && (
          <p className="mt-0.5 hidden truncate text-[11px] text-slate-400 sm:block">
            {product.subcategory}
          </p>
        )}

        {/* Bottom Price + Full-Width Add to Cart */}
        <div className="mt-auto space-y-2 pt-2">
          <div className="flex flex-wrap items-baseline gap-x-1.5 gap-y-0.5 border-t border-slate-100 pt-2 sm:gap-x-2">
            <span className="text-sm font-extrabold tracking-tight text-slate-900 sm:text-lg">
              {formatINR(price)}
            </span>
            {mrp > price && (
              <span className="text-[10px] font-medium text-slate-400 line-through sm:text-xs">
                {formatINR(mrp)}
              </span>
            )}
            {discount > 0 && (
              <span className="ml-auto hidden text-[11px] font-bold text-emerald-600 sm:inline">
                Save {formatINR(mrp - price)}
              </span>
            )}
          </div>

          <QuantityStepper product={product} size="sm" fullWidth label="Add to Cart" />
        </div>
      </div>
    </TiltCard3D>
  );
}
