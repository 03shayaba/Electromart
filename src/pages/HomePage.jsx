import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Armchair,
  ArrowRight,
  Clock,
  Flame,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  Sparkles,
  Tag,
  TrendingUp,
  Truck,
  Tv,
  Zap,
} from 'lucide-react';
import { bannersApi, normalizeBanner } from '../services/api';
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
              className="shrink-0 rounded-full bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {outOfStock ? 'Out' : 'Add'}
            </button>
          ) : (
            <div className="inline-flex h-8 shrink-0 items-center overflow-hidden rounded-full bg-navy-900 text-white shadow-sm">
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

      {/* 2. Shop by Category (Right below Hero Banner) */}
      {categories.length > 0 && (
        <section className="border-b border-slate-200 bg-slate-50 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
                  Shop By Department
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Shop by Category
                </h2>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700"
              >
                Browse All ({allProducts.length}) <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {categories.map((cat) => (
                <CategoryCard
                  key={cat.id}
                  category={cat}
                  productCount={allProducts.filter((p) => p.category === cat.slug).length}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 3. Trending Products */}
      {trendingProducts.length > 0 && (
        <section className="border-b border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-amber-700">
                  <TrendingUp className="h-3.5 w-3.5" /> Most Viewed
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Trending Products</h2>
              </div>
              <Link to="/products?sort=popular" className="text-xs font-bold text-brand-600 hover:underline">
                Explore →
              </Link>
            </div>
            <ProductSlider products={trendingProducts} />
          </div>
        </section>
      )}

      {/* 3. Best Sellers */}
      {bestSellers.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="mb-6 flex items-end justify-between">
            <div>
              <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-brand-600">
                <Flame className="h-3.5 w-3.5" /> Customer Favorites
              </p>
              <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Best Sellers</h2>
            </div>
            <Link to="/products?sort=popular" className="text-xs font-bold text-brand-600 hover:underline">
              See All →
            </Link>
          </div>
          <ProductSlider products={bestSellers} />
        </section>
      )}

      {/* 4. Special Deals */}
      {specialDeals.length > 0 && (
        <section className="border-t border-slate-200 bg-white py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-rose-600">
                  <Tag className="h-3.5 w-3.5" /> Verified Discounts
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Special Deals</h2>
              </div>
              <Link to="/products?deals=true" className="text-xs font-bold text-rose-600 hover:underline">
                All Deals →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {specialDeals.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 5. Recommended For You */}
      {recommendedProducts.length > 0 && (
        <section className="border-t border-slate-200 bg-slate-50 py-12">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-6 flex items-end justify-between">
              <div>
                <p className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-emerald-700">
                  <Sparkles className="h-3.5 w-3.5" /> Top Rated
                </p>
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Recommended For You</h2>
              </div>
              <Link to="/products?sort=rating" className="text-xs font-bold text-brand-600 hover:underline">
                View All →
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recommendedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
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
                <h2 className="mt-1 text-2xl font-extrabold text-slate-900">Recently Viewed</h2>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {recentlyViewedProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 8. Trust & Delivery Strip (3D Elevated Feature Cards) */}
      <section className="border-y border-slate-200/80 bg-gradient-to-b from-slate-100/70 via-slate-50 to-slate-100/70 py-8">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-4 px-4 sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          {[
            {
              icon: Truck,
              title: 'Free Delivery',
              sub: 'Orders above ₹5,000',
              iconGrad: 'from-blue-500 to-blue-700',
              iconShadow: 'shadow-[0_8px_18px_-6px_rgba(37,99,235,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]',
            },
            {
              icon: ShieldCheck,
              title: 'Trusted Warranty',
              sub: 'Up to 10 Years coverage',
              iconGrad: 'from-emerald-500 to-emerald-700',
              iconShadow: 'shadow-[0_8px_18px_-6px_rgba(16,185,129,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]',
            },
            {
              icon: Zap,
              title: 'Energy Efficient',
              sub: 'BLDC & 5-Star rated',
              iconGrad: 'from-amber-400 to-amber-600',
              iconShadow: 'shadow-[0_8px_18px_-6px_rgba(245,158,11,0.55),inset_0_1px_0_rgba(255,255,255,0.4)]',
            },
            {
              icon: Tag,
              title: 'Special Offers',
              sub: 'WELCOME10 · HOME15',
              iconGrad: 'from-rose-500 to-rose-700',
              iconShadow: 'shadow-[0_8px_18px_-6px_rgba(225,29,72,0.55),inset_0_1px_0_rgba(255,255,255,0.35)]',
            },
          ].map((item) => (
            <TiltCard3D
              key={item.title}
              maxTilt={5}
              className="group flex items-center gap-4 rounded-2xl p-4 sm:p-5"
            >
              <div
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${item.iconGrad} text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105 ${item.iconShadow}`}
              >
                <item.icon className="h-5 w-5 drop-shadow-sm" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold text-slate-900">{item.title}</p>
                <p className="mt-0.5 text-xs font-medium text-slate-500">{item.sub}</p>
              </div>
            </TiltCard3D>
          ))}
        </div>
      </section>

      {/* 9. Asymmetric Split Editorial Category Sections (Alternating Left/Right) */}
      {categories.map((cat, idx) => {
        const allCatProducts = allProducts.filter((p) => p.category === cat.slug);
        const categoryProducts = allCatProducts.slice(0, 4);
        const isReversed = idx % 2 === 1;

        if (categoryProducts.length === 0) return null;

        return (
          <section
            key={cat.id}
            id={cat.slug}
            className="border-t border-slate-200/80 py-12 sm:py-14"
          >
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
              <div
                className={`grid grid-cols-1 gap-5 lg:items-stretch ${
                  isReversed
                    ? 'lg:grid-cols-[minmax(0,62fr)_minmax(0,38fr)]'
                    : 'lg:grid-cols-[minmax(0,38fr)_minmax(0,62fr)]'
                }`}
              >
                {/* Tall Lifestyle Category Card */}
                <Link
                  to={`/products?category=${cat.slug}`}
                  aria-label={`Explore ${cat.name}`}
                  className={`group relative flex min-h-[360px] flex-col justify-end overflow-hidden rounded-3xl bg-slate-900 p-6 shadow-md sm:min-h-[420px] sm:p-7 lg:min-h-full ${
                    isReversed ? 'lg:order-2' : 'lg:order-1'
                  }`}
                >
                  <img
                    src={cat.image}
                    alt={cat.name}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = cat.fallbackImage;
                    }}
                    className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                  {/* Smooth Bottom Readability Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/35 to-transparent" />

                  <div className="relative z-10 flex flex-col items-start">
                    <span className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white backdrop-blur-md">
                      {allCatProducts.length}{' '}
                      {allCatProducts.length === 1 ? 'Product' : 'Products'}
                    </span>

                    <h2 className="mt-3 text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
                      {cat.name}
                    </h2>

                    {cat.description && (
                      <p className="mt-1.5 line-clamp-2 max-w-xs text-sm leading-relaxed text-slate-200">
                        {cat.description}
                      </p>
                    )}

                    <span className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 text-sm font-bold text-slate-900 shadow-lg transition group-hover:bg-slate-100">
                      Explore {cat.name}
                      <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                    </span>
                  </div>
                </Link>

                {/* 2x2 Compact Product Grid */}
                <div
                  className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
                    isReversed ? 'lg:order-1' : 'lg:order-2'
                  }`}
                >
                  {categoryProducts.map((product) => (
                    <EditorialProductCard key={product.id} product={product} />
                  ))}
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
}
