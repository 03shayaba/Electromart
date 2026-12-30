import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AirVent,
  Armchair,
  ArrowRight,
  BedDouble,
  Cable,
  Clock,
  Fan,
  Flame,
  Heart,
  Lightbulb,
  Minus,
  Plug,
  Plus,
  ShieldCheck,
  Sofa,
  Sparkles,
  Speaker,
  Tag,
  ToggleRight,
  TrendingUp,
  Truck,
  Tv,
  Zap,
} from 'lucide-react';
import {
  bannersApi,
  normalizeBanner,
  normalizeSubcategory,
  subcategoriesApi,
} from '../services/api';
import { formatINR, getCategoryFallback } from '../services/mockData';
import { useStore } from '../context/StoreContext';
import CategoryCard from '../components/CategoryCard';
import ProductCard from '../components/ProductCard';
import ProductSlider from '../components/ProductSlider';
import HeroSlider from '../components/HeroSlider';
import TiltCard3D from '../components/TiltCard3D';

const CATEGORY_ICON_MAP = {
  electronics: Tv,
  electrical: Zap,
  furniture: Armchair,
};

function getSubcategoryIcon(name = '') {
  const n = String(name).toLowerCase();
  if (n.includes('washing')) return Sparkles;
  if (/\bac\b/.test(n) || n.includes('air cond')) return AirVent;
  if (n.includes('tv') || n.includes('television')) return Tv;
  if (n.includes('fan')) return Fan;
  if (n.includes('light') || n.includes('bulb') || n.includes('led')) return Lightbulb;
  if (n.includes('switch')) return ToggleRight;
  if (n.includes('cable') || n.includes('wire')) return Cable;
  if (n.includes('mcb')) return ShieldCheck;
  if (n.includes('accessor') || n.includes('plug')) return Plug;
  if (n.includes('speaker') || n.includes('audio')) return Speaker;
  if (n.includes('sofa')) return Sofa;
  if (n.includes('bed')) return BedDouble;
  if (n.includes('chair')) return Armchair;
  return Sparkles;
}

function formatSubcategoryLabel(name = '') {
  const trimmed = String(name).trim();
  if (!trimmed) return '';
  if (trimmed === trimmed.toLowerCase()) {
    return trimmed.replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return trimmed;
}

const CATEGORY_BUTTON_CLASS = {
  electronics: 'bg-brand-600 hover:bg-brand-700 text-white',
  electrical: 'bg-brand-600 hover:bg-brand-700 text-white',
  furniture: 'bg-brand-600 hover:bg-brand-700 text-white',
};

const CATEGORY_ACCENT_TEXT = {
  electronics: 'text-blue-700',
  electrical: 'text-amber-700',
  furniture: 'text-emerald-700',
};

const CATEGORY_ORDER = ['electronics', 'electrical', 'furniture'];

function interleaveByCategory(items, maxItems) {
  const buckets = new Map();
  CATEGORY_ORDER.forEach((cat) => buckets.set(cat, []));

  items.forEach((item) => {
    const key = item.category || 'other';
    if (!buckets.has(key)) buckets.set(key, []);
    buckets.get(key).push(item);
  });

  const result = [];
  const seen = new Set();
  const keys = Array.from(buckets.keys());
  let added = true;

  while (added && result.length < maxItems) {
    added = false;
    for (const key of keys) {
      const list = buckets.get(key);
      if (list && list.length > 0) {
        const next = list.shift();
        if (!seen.has(next.id)) {
          seen.add(next.id);
          result.push(next);
          added = true;
          if (result.length >= maxItems) break;
        }
      }
    }
  }

  return result;
}

function EditorialProductCard({ product }) {
  const { cart, addToCart, updateCartQuantity, toggleWishlist, isInWishlist } = useStore();
  const wishlisted = isInWishlist(product.id);
  const cartItem = cart.find((item) => item.id === product.id);
  const qty = cartItem?.quantity || 0;
  const maxStock = Number(product.stock ?? 0);
  const outOfStock = maxStock <= 0;
  const mrp = Number(product.mrp || 0);
  const price = Number(product.price || 0);
  const discount =
    typeof product.discount === 'number'
      ? product.discount
      : mrp > price
      ? Math.round(((mrp - price) / mrp) * 100)
      : 0;
  const fallback = getCategoryFallback(product.category);

  return (
    <div className="card-3d-slab group flex h-full flex-col rounded-2xl p-3">
      {/* Clean Rounded Inner Image */}
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100">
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

        {discount > 0 && (
          <span className="absolute left-2.5 top-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-slate-800 shadow-sm backdrop-blur-sm">
            {discount}% OFF
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute right-2.5 top-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-white/95 shadow-sm backdrop-blur-sm transition hover:scale-105 ${
            wishlisted ? 'text-rose-500' : 'text-slate-500 hover:text-rose-500'
          }`}
        >
          <Heart className={`h-4 w-4 ${wishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Title + Price + Compact Add Pill */}
      <div className="flex flex-1 flex-col pt-3">
        <Link
          to={`/products/${product.id}`}
          className="line-clamp-2 text-sm font-semibold leading-snug text-slate-900 transition-colors hover:text-brand-600"
        >
          {product.name}
        </Link>

        <div className="mt-auto flex items-center justify-between gap-2 pt-3">
          <div className="min-w-0">
            <p className="text-base font-extrabold tracking-tight text-slate-900">
              {formatINR(price)}
            </p>
            {mrp > price && (
              <p className="text-[11px] text-slate-400 line-through">{formatINR(mrp)}</p>
            )}
          </div>

          {qty <= 0 ? (
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => addToCart(product, 1)}
              className="shrink-0 rounded-full bg-blue-600 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {outOfStock ? 'Out' : 'Add'}
            </button>
          ) : (
            <div className="inline-flex h-8 shrink-0 items-center overflow-hidden rounded-full bg-blue-600 text-white shadow-sm">
              <button
                type="button"
                onClick={() => updateCartQuantity(product.id, qty - 1)}
                aria-label="Decrease quantity"
                className="flex h-full w-7 items-center justify-center hover:bg-white/15"
              >
                <Minus className="h-3 w-3" />
              </button>
              <span className="min-w-[1.5rem] text-center text-xs font-bold">{qty}</span>
              <button
                type="button"
                disabled={qty >= maxStock}
                onClick={() => updateCartQuantity(product.id, qty + 1)}
                aria-label="Increase quantity"
                className="flex h-full w-7 items-center justify-center hover:bg-white/15 disabled:opacity-40"
              >
                <Plus className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function HomePage() {
  const {
    isApiMode,
    catalogSource,
    categories = [],
    products: allProducts = [],
    catalogLoading,
    catalogError,
    recentlyViewed,
  } = useStore();
  const [liveBanners, setLiveBanners] = useState([]);
  const [liveSubcategories, setLiveSubcategories] = useState([]);

  useEffect(() => {
    let active = true;
    bannersApi
      .list()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        const normalized = list
          .map(normalizeBanner)
          .filter((b) => b && b.isActive && b.image)
          .sort((a, b) => a.displayOrder - b.displayOrder);
        setLiveBanners(normalized);
      })
      .catch(() => {
        if (active) setLiveBanners([]);
      });
    subcategoriesApi
      .list()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        const normalized = list
          .map(normalizeSubcategory)
          .filter((s) => s && s.id && s.isActive !== false);
        setLiveSubcategories(normalized);
      })
      .catch(() => {
        if (active) setLiveSubcategories([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const banners = liveBanners;

  const bestSellers = useMemo(() => {
    const flagged = allProducts
      .filter((p) => p.isBestSeller === true)
      .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
    return flagged;
  }, [allProducts]);

  const trendingProducts = useMemo(() => {
    const flagged = allProducts
      .filter((p) => p.isTrending === true)
      .sort((a, b) => (b.reviewCount || 0) - (a.reviewCount || 0));
    return flagged;
  }, [allProducts]);

  const specialDeals = useMemo(() => {
    const discounted = [...allProducts]
      .filter((p) => Number(p.discount) > 0)
      .sort((a, b) => b.discount - a.discount);
    return interleaveByCategory(discounted, 4);
  }, [allProducts]);

  const recommendedProducts = useMemo(
    () => [...allProducts].sort((a, b) => b.rating - a.rating).slice(0, 4),
    [allProducts]
  );

  const recentlyViewedProducts = useMemo(
    () =>
      recentlyViewed
        .map((id) => allProducts.find((p) => p.id === id))
        .filter(Boolean)
        .slice(0, 4),
    [recentlyViewed, allProducts]
  );

  return (
    <div>
      {/* 1. Hero Image Slider */}
      <HeroSlider slides={banners} products={allProducts} />

      {catalogError && (
        <div className="mx-auto mt-4 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            Backend error: {catalogError}
          </div>
        </div>
      )}
      {catalogLoading && (
        <div className="mx-auto max-w-7xl px-4 py-10 text-center text-sm text-slate-500">
          Loading live catalogue from backend...
        </div>
      )}

      {/* 2. Shop by Category (Circular Infinite Auto-Slider, pauses on hover) */}
      {categories.length > 0 && (() => {
        // Repeat items so the track stays seamless on wide desktop viewports even with 3 categories
        const repeatCount = Math.max(2, Math.ceil(8 / categories.length));
        const loopSet = Array.from({ length: repeatCount }, (_, rIdx) =>
          categories.map((cat) => ({ cat, key: `${rIdx}-${cat.id}` }))
        ).flat();

        return (
          <section className="overflow-hidden border-b border-slate-200 bg-slate-50 py-10 sm:py-12">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600 sm:text-xs">
                    Shop By Department
                  </p>
                  <h2 className="mt-0.5 text-lg font-extrabold text-slate-900 sm:mt-1 sm:text-2xl lg:text-3xl">
                    Shop by Category
                  </h2>
                </div>
                <Link
                  to="/products"
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-4 sm:py-2"
                >
                  Browse All ({allProducts.length}) <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="category-marquee-viewport relative overflow-hidden py-3">
                {/* Soft left & right edge fade masks */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-slate-50 to-transparent sm:w-20"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-slate-50 to-transparent sm:w-20"
                />

                <div className="category-marquee-track">
                  {/* First half */}
                  <div className="flex shrink-0 items-start gap-8 pr-8 sm:gap-12 sm:pr-12 lg:gap-14 lg:pr-14">
                    {loopSet.map(({ cat, key }) => (
                      <CategoryCard
                        key={`a-${key}`}
                        category={cat}
                        productCount={allProducts.filter((p) => p.category === cat.slug).length}
                      />
                    ))}
                  </div>
                  {/* Duplicate second half for seamless infinite loop */}
                  <div
                    aria-hidden="true"
                    className="flex shrink-0 items-start gap-8 pr-8 sm:gap-12 sm:pr-12 lg:gap-14 lg:pr-14"
                  >
                    {loopSet.map(({ cat, key }) => (
                      <CategoryCard
                        key={`b-${key}`}
                        category={cat}
                        productCount={allProducts.filter((p) => p.category === cat.slug).length}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })()}

      {/* 2.5. Shop by Subcategory (Same Circular Auto-Slider UI as Category, pauses on hover) */}
      {liveSubcategories.length > 0 && (
        <section className="overflow-hidden border-b border-slate-200 bg-white py-10 sm:py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between gap-3 sm:mb-8">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-brand-600 sm:text-xs">
                  Browse Quickly
                </p>
                <h2 className="mt-0.5 text-lg font-extrabold text-slate-900 sm:mt-1 sm:text-2xl lg:text-3xl">
                  Shop by Subcategory
                </h2>
              </div>
              <Link
                to="/products"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-4 sm:py-2"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="category-marquee-viewport relative overflow-hidden py-3">
              {/* Soft left & right edge fade masks */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 z-10 w-10 bg-gradient-to-r from-white to-transparent sm:w-20"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 right-0 z-10 w-10 bg-gradient-to-l from-white to-transparent sm:w-20"
              />

              <div className="category-marquee-track">
                {[0, 1].map((copyIdx) => (
                  <div
                    key={copyIdx}
                    aria-hidden={copyIdx === 1}
                    className="flex shrink-0 items-start gap-8 pr-8 sm:gap-12 sm:pr-12 lg:gap-14 lg:pr-14"
                  >
                    {liveSubcategories.map((sub) => {
                      const parentCat =
                        categories.find((c) => String(c.id) === String(sub.parentCategoryId)) ||
                        categories.find(
                          (c) =>
                            c.slug &&
                            sub.parentCategorySlug &&
                            String(c.slug).toLowerCase() ===
                              String(sub.parentCategorySlug).toLowerCase()
                        );
                      const parentSlug = parentCat?.slug || sub.parentCategorySlug || '';
                      const linkTo = parentSlug
                        ? `/products?category=${parentSlug}&subcategory=${sub.id}`
                        : `/products?subcategory=${sub.id}`;
                      const displayName = formatSubcategoryLabel(sub.name);
                      const SubIcon = getSubcategoryIcon(sub.name);

                      return (
                        <Link
                          key={`${copyIdx}-${sub.id}`}
                          to={linkTo}
                          aria-label={`Browse ${displayName}`}
                          className="group flex shrink-0 flex-col items-center text-center focus:outline-none"
                        >
                          {/* Circular Image — Same Exact Style as CategoryCard, Zero Text Overlay */}
                          <div className="relative flex h-24 w-24 items-center justify-center overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-md ring-1 ring-slate-200/80 transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg group-hover:ring-slate-400 sm:h-32 sm:w-32 lg:h-36 lg:w-36">
                            {sub.image ? (
                              <img
                                src={sub.image}
                                alt={displayName}
                                loading="lazy"
                                className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
                              />
                            ) : (
                              <SubIcon className="h-8 w-8 text-slate-400 sm:h-10 sm:w-10" />
                            )}
                          </div>

                          {/* Subcategory Name Strictly Below Image */}
                          <h3 className="mt-3.5 max-w-[112px] truncate text-sm font-bold tracking-tight text-slate-900 transition-colors group-hover:text-brand-600 sm:max-w-[144px] sm:text-base">
                            {displayName}
                          </h3>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. Trending Products (2 Rows, No Slider Arrows) */}
      {trendingProducts.length > 0 && (
        <section className="border-b border-slate-200 bg-white py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-700 sm:text-xs">
                  <TrendingUp className="h-3.5 w-3.5" /> Most Viewed
                </p>
                <h2 className="mt-0.5 truncate text-lg font-extrabold text-slate-900 sm:mt-1 sm:text-2xl">Trending Products</h2>
              </div>
              <Link
                to="/products?sort=popular"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-4 sm:py-2"
              >
                See All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {trendingProducts.slice(0, 8).map((product, idx) => (
                <div key={product.id} className={idx >= 4 ? 'hidden lg:block' : ''}>
                  <ProductCard product={product} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Best Sellers (2 Rows, No Slider Arrows) */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-3.5 py-8 sm:px-6 sm:py-12 lg:px-8">
          <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
            <div className="min-w-0">
              <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-brand-600 sm:text-xs">
                <Flame className="h-3.5 w-3.5" /> Customer Favorites
              </p>
              <h2 className="mt-0.5 truncate text-lg font-extrabold text-slate-900 sm:mt-1 sm:text-2xl">Best Sellers</h2>
            </div>
            <Link
              to="/products?sort=popular"
              className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-4 sm:py-2"
            >
              See All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {bestSellers.slice(0, 8).map((product, idx) => (
              <div key={product.id} className={idx >= 4 ? 'hidden lg:block' : ''}>
                <ProductCard product={product} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 4. Special Deals */}
      {specialDeals.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-600 sm:text-xs">
                  <Tag className="h-3.5 w-3.5" /> Verified Discounts
                </p>
                <h2 className="mt-0.5 truncate text-lg font-extrabold text-slate-900 sm:mt-1 sm:text-2xl">Special Deals</h2>
              </div>
              <Link
                to="/products?deals=true"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-rose-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-rose-700 sm:px-4 sm:py-2"
              >
                All Deals <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {specialDeals.map((p, idx) => (
                <div key={p.id} className={idx >= 2 ? 'hidden lg:block' : ''}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Recommended For You */}
      {recommendedProducts.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50 py-8 sm:py-12">
          <div className="mx-auto max-w-7xl px-3.5 sm:px-6 lg:px-8">
            <div className="mb-4 flex items-end justify-between gap-3 sm:mb-6">
              <div className="min-w-0">
                <p className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-emerald-700 sm:text-xs">
                  <Sparkles className="h-3.5 w-3.5" /> Top Rated
                </p>
                <h2 className="mt-0.5 truncate text-lg font-extrabold text-slate-900 sm:mt-1 sm:text-2xl">Recommended For You</h2>
              </div>
              <Link
                to="/products?sort=rating"
                className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:px-4 sm:py-2"
              >
                View All <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {recommendedProducts.map((p, idx) => (
                <div key={p.id} className={idx >= 2 ? 'hidden lg:block' : ''}>
                  <ProductCard product={p} />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Recently Viewed (In-memory session — zero fake items) */}
      {recentlyViewedProducts.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-slate-500">
                  <Clock className="h-3.5 w-3.5" /> Your Activity
                </p>
                <h2 className="mt-0.5 text-lg font-extrabold text-slate-900 sm:mt-1 sm:text-2xl">Recently Viewed</h2>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {recentlyViewedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Trust & Delivery Strip (Clean Balanced Feature Cards) */}
      <section className="border-y border-slate-200/80 bg-slate-50/80 py-6 sm:py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:gap-4 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              icon: Truck,
              title: 'Free Delivery',
              sub: 'Orders above ₹5,000',
              iconBg: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
            },
            {
              icon: ShieldCheck,
              title: 'Trusted Warranty',
              sub: 'Up to 10 Years coverage',
              iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
            },
            {
              icon: Zap,
              title: 'Energy Efficient',
              sub: 'BLDC & 5-Star rated',
              iconBg: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
            },
            {
              icon: Tag,
              title: 'Special Offers',
              sub: 'Save with live coupons',
              iconBg: 'bg-rose-50 text-rose-600 ring-1 ring-rose-100',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-sm transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:gap-3.5 sm:p-5 sm:text-left"
            >
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${item.iconBg} sm:h-12 sm:w-12 sm:rounded-2xl`}
              >
                <item.icon className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-slate-900 sm:text-sm">{item.title}</p>
                <p className="mt-0.5 text-[11px] text-slate-500 sm:text-xs">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 9. Subcategory-Wise Showcase Rows (Live from GET /subcategories) */}
      {liveSubcategories.map((sub) => {
        const subNameLower = String(sub.name || '').trim().toLowerCase();
        const subProducts = allProducts.filter(
          (p) =>
            (p.subcategoryId && String(p.subcategoryId) === String(sub.id)) ||
            (subNameLower && String(p.subcategory || '').trim().toLowerCase() === subNameLower)
        );

        if (subProducts.length === 0) return null;

        const visibleProducts = subProducts.slice(0, 4);
        const parentCat =
          categories.find((c) => String(c.id) === String(sub.parentCategoryId)) ||
          categories.find(
            (c) =>
              c.slug &&
              sub.parentCategorySlug &&
              String(c.slug).toLowerCase() === String(sub.parentCategorySlug).toLowerCase()
          );
        const parentSlug = parentCat?.slug || sub.parentCategorySlug || '';
        const parentName = String(parentCat?.name || sub.parentCategoryName || '')
          .trim()
          .toLowerCase()
          .replace(/\b\w/g, (ch) => ch.toUpperCase());

        const CatIcon = CATEGORY_ICON_MAP[parentSlug] || Sparkles;
        const iconStyleMap = {
          electronics: 'bg-blue-50 text-blue-600 ring-blue-100',
          electrical: 'bg-amber-50 text-amber-600 ring-amber-100',
          furniture: 'bg-emerald-50 text-emerald-600 ring-emerald-100',
        };
        const iconStyle =
          iconStyleMap[parentSlug] || 'bg-slate-100 text-slate-700 ring-slate-200';
        const linkTo = parentSlug
          ? `/products?category=${parentSlug}&subcategory=${sub.id}`
          : `/products?subcategory=${sub.id}`;

        return (
          <section
            key={sub.id}
            id={sub.slug || sub.id}
            className="border-t border-slate-200/80 py-8 sm:py-11"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              {/* Clean Single-Row Subcategory Section Header */}
              <div className="mb-4 flex items-center justify-between gap-3 sm:mb-6">
                <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
                  <div
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ring-1 sm:h-11 sm:w-11 sm:rounded-2xl ${iconStyle}`}
                  >
                    <CatIcon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                  <div className="min-w-0">
                    {parentName && (
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 sm:text-[11px]">
                        {parentName}
                      </p>
                    )}
                    <h2 className="truncate text-base font-extrabold tracking-tight text-slate-900 sm:text-2xl">
                      {formatSubcategoryLabel(sub.name)}
                    </h2>
                  </div>
                </div>

                <Link
                  to={linkTo}
                  className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700 sm:gap-1.5 sm:px-4 sm:py-2"
                >
                  <span className="sm:hidden">See All</span>
                  <span className="hidden sm:inline">View All {formatSubcategoryLabel(sub.name)}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>

              {/* Dynamic Row: Full width on mobile if 1 product, exact same 4-col width on desktop */}
              <div
                className={
                  visibleProducts.length === 1
                    ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4'
                    : 'grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4'
                }
              >
                {visibleProducts.map((product, idx) => (
                  <div key={product.id} className={idx >= 2 ? 'hidden lg:block' : ''}>
                    <ProductCard product={product} />
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
