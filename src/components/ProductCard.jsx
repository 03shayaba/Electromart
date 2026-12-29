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
        <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
          {discount > 0 && (
            <span className="rounded-lg bg-rose-600 px-2 py-0.5 text-[11px] font-bold tracking-wide text-white shadow-sm">
              {discount}% OFF
            </span>
          )}
          {product.badge && (
            <span className="rounded-lg bg-navy-900/90 px-2 py-0.5 text-[11px] font-medium text-white shadow-sm backdrop-blur-sm">
              {product.badge}
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-slate-200/80 bg-white/95 shadow-sm backdrop-blur-sm transition hover:scale-105 ${
            wishlisted ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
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
      <div className="flex flex-1 flex-col p-4">
        {/* Category & Brand Row */}
        <div className="flex items-center justify-between gap-2 text-[10px]">
          <span
            className={`rounded-md px-2 py-0.5 font-bold uppercase tracking-wider ${
              CATEGORY_BADGE_MAP[product.category] || 'text-slate-600 bg-slate-100'
            }`}
          >
            {product.categoryLabel || product.category}
          </span>
          {product.brand && (
            <span className="truncate text-[11px] font-medium text-slate-400">
              {product.brand}
            </span>
          )}
        </div>

        {/* Title (consistent 2-line slot so all cards align horizontally) */}
        <Link
          to={`/products/${product.id}`}
          className="mt-2.5 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-slate-900 transition-colors hover:text-brand-600"
        >
          {product.name}
        </Link>

        {product.subcategory && (
          <p className="mt-0.5 truncate text-[11px] text-slate-400">
            {product.subcategory}
          </p>
        )}

        {/* Bottom Price + Full-Width Add to Cart */}
        <div className="mt-auto space-y-2.5 pt-2.5">
          <div className="flex items-baseline gap-2 border-t border-slate-100 pt-3">
            <span className="text-lg font-extrabold tracking-tight text-slate-900">
              {formatINR(price)}
            </span>
            {mrp > price && (
              <span className="text-xs font-medium text-slate-400 line-through">
                {formatINR(mrp)}
              </span>
            )}
            {discount > 0 && (
              <span className="ml-auto text-[11px] font-bold text-emerald-600">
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
