import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getCategoryFallback } from '../services/mockData';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/EmptyState';
import QuantityStepper from '../components/QuantityStepper';

export default function WishlistPage() {
  const { wishlist, toggleWishlist, clearWishlist } = useStore();

  if (wishlist.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Wishlist' }]} />
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart icon on any product to save it here for later."
          actionLabel="Explore Products"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: 'Wishlist' }]} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          My Wishlist ({wishlist.length})
        </h1>
        <button
          type="button"
          onClick={clearWishlist}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Wishlist
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {wishlist.map((item) => (
          <div
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white"
          >
            <Link to={`/products/${item.id}`} className="aspect-[4/3] overflow-hidden bg-slate-100">
              <img
                src={item.image || getCategoryFallback(item.category)}
                alt={item.name}
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = getCategoryFallback(item.category);
                }}
                className="h-full w-full object-cover transition hover:scale-105"
              />
            </Link>
            <div className="flex flex-1 flex-col p-4">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                {item.categoryLabel}
              </span>
              <Link
                to={`/products/${item.id}`}
                className="mt-1 line-clamp-2 text-sm font-semibold text-slate-900 hover:text-brand-600"
              >
                {item.name}
              </Link>
              <p className="mt-2 text-lg font-bold text-slate-900">
                {formatINR(item.price)}
              </p>

              <div className="mt-auto flex items-center gap-2 pt-4">
                <div className="flex-1">
                  <QuantityStepper product={item} size="sm" fullWidth label="Add to Cart" />
                </div>
                <button
                  type="button"
                  onClick={() => toggleWishlist(item)}
                  aria-label="Remove"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:border-rose-200 hover:text-rose-500"
                >
                  <Trash2 className="h-4 w-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
