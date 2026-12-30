import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Check,
  ChevronDown,
  Flame,
  LayoutGrid,
  Loader2,
  Monitor,
  Percent,
  Plug,
  Search,
  Sofa,
  Tag,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import {
  normalizeProduct,
  normalizeSubcategory,
  productsApi,
  subcategoriesApi,
} from '../services/api';
import ProductCard from '../components/ProductCard';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/EmptyState';

const PAGE_SIZE = 12;

function formatCategoryLabel(name = '') {
  const trimmed = String(name).trim();
  if (!trimmed) return '';
  if (trimmed === trimmed.toUpperCase() && trimmed.length > 3) {
    return trimmed
      .toLowerCase()
      .replace(/\b\w/g, (ch) => ch.toUpperCase());
  }
  return trimmed;
}

function getCategoryIcon(slug = '') {
  const s = String(slug).toLowerCase();
  if (s.includes('electr') && !s.includes('electronic')) return Plug;
  if (s.includes('electronic')) return Monitor;
  if (s.includes('furn')) return Sofa;
  return Tag;
}

const DEFAULT_CATEGORY_SUBTITLES = {
  electrical: 'Lighting, fans and everyday essentials',
  electronics: 'Smart TVs, appliances and modern home tech',
  furniture: 'Crafted comfort for living and workspaces',
};

export default function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    categories = [],
    products: allProducts = [],
    catalogLoading,
    catalogError,
  } = useStore();

  const initialCategory = searchParams.get('category') || 'all';
  const initialSubcategory = searchParams.get('subcategory') || 'all';
  const initialSearch = searchParams.get('search') || '';
  const initialSort = searchParams.get('sort') || 'featured';
  const initialDeals = searchParams.get('deals') === 'true';

  const [category, setCategory] = useState(initialCategory);
  const [subcategory, setSubcategory] = useState(initialSubcategory);
  const [search, setSearch] = useState(initialSearch);
  const [sort, setSort] = useState(initialSort);
  const [maxPrice, setMaxPrice] = useState(100000);
  const [dealsOnly, setDealsOnly] = useState(initialDeals);
  const [page, setPage] = useState(1);
  const [showMobileSubDropdown, setShowMobileSubDropdown] = useState(false);
  const mobileSubRef = useRef(null);

  // Close custom mobile subcategory dropdown on outside click
  useEffect(() => {
    if (!showMobileSubDropdown) return;
    const handleOutside = (e) => {
      if (mobileSubRef.current && !mobileSubRef.current.contains(e.target)) {
        setShowMobileSubDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('touchstart', handleOutside);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('touchstart', handleOutside);
    };
  }, [showMobileSubDropdown]);
  const [subcategoriesList, setSubcategoriesList] = useState([]);
  const [subProducts, setSubProducts] = useState(null);
  const [subLoading, setSubLoading] = useState(false);

  // Sync URL query params when navigated from header / homepage links
  useEffect(() => {
    setCategory(searchParams.get('category') || 'all');
    setSubcategory(searchParams.get('subcategory') || 'all');
    setSearch(searchParams.get('search') || '');
    setSort(searchParams.get('sort') || 'featured');
    setDealsOnly(searchParams.get('deals') === 'true');
    setPage(1);
  }, [searchParams]);

  const activeCategoryObj = categories.find((c) => c.slug === category);

  // Fetch live subcategories (scoped to active category when selected)
  useEffect(() => {
    let active = true;
    const req = activeCategoryObj?.id
      ? subcategoriesApi.listByCategory(activeCategoryObj.id)
      : subcategoriesApi.list();
    req
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setSubcategoriesList(
          list.map(normalizeSubcategory).filter((s) => s && s.id && s.isActive !== false)
        );
      })
      .catch(() => {
        if (active) setSubcategoriesList([]);
      });
    return () => {
      active = false;
    };
  }, [activeCategoryObj?.id]);

  // Always fetch products live from backend API for:
  // 1) All Categories -> GET /products?limit=100
  // 2) Category selected -> GET /products?category=:categoryId&limit=100
  // 3) Subcategory selected -> GET /products?subcategory=:subcategoryId&limit=100
  useEffect(() => {
    let active = true;
    const params = { limit: 100 };

    if (subcategory && subcategory !== 'all') {
      params.subcategory = subcategory;
    } else if (category && category !== 'all') {
      // Wait for categories list to resolve the backend category ID
      if (!activeCategoryObj?.id) return () => { active = false; };
      params.category = activeCategoryObj.id;
    }

    setSubLoading(true);
    productsApi
      .list(params)
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setSubProducts(list.map(normalizeProduct).filter(Boolean));
      })
      .catch(() => {
        if (active) setSubProducts([]);
      })
      .finally(() => {
        if (active) setSubLoading(false);
      });

    return () => {
      active = false;
    };
  }, [category, activeCategoryObj?.id, subcategory]);

  const activeSubcategoryObj = subcategoriesList.find((s) => s.id === subcategory);

  const filteredProducts = useMemo(() => {
    let result = subProducts !== null ? [...subProducts] : [...allProducts];

    if (subProducts === null && category !== 'all') {
      result = result.filter((p) => p.category === category);
    }
    if (dealsOnly) {
      result = result.filter((p) => p.mrp > p.price && ((p.mrp - p.price) / p.mrp) * 100 >= 20);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q))
      );
    }
    result = result.filter((p) => p.price <= maxPrice);

    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'rating':
        result.sort((a, b) => b.rating - a.rating);
        break;
      case 'popular':
        result.sort((a, b) => b.reviewCount - a.reviewCount);
        break;
      default:
        result.sort((a, b) => Number(b.isFeatured) - Number(a.isFeatured));
    }

    return result;
  }, [allProducts, subProducts, category, dealsOnly, search, maxPrice, sort]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const maxDealDiscount = useMemo(() => {
    const source = dealsOnly ? filteredProducts : allProducts;
    let maxPct = 0;
    for (const p of source) {
      if (p.mrp > p.price && p.mrp > 0) {
        const pct = Math.round(((p.mrp - p.price) / p.mrp) * 100);
        if (pct > maxPct) maxPct = pct;
      }
    }
    return maxPct;
  }, [dealsOnly, filteredProducts, allProducts]);

  const handleCategoryChange = (slug) => {
    setCategory(slug);
    setSubcategory('all');
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (slug === 'all') {
      next.delete('category');
    } else {
      next.set('category', slug);
    }
    next.delete('subcategory');
    setSearchParams(next);
  };

  const handleSubcategoryChange = (sub) => {
    setSubcategory(sub);
    setPage(1);
    const next = new URLSearchParams(searchParams);
    if (sub === 'all') {
      next.delete('subcategory');
    } else {
      next.set('subcategory', sub);
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setCategory('all');
    setSubcategory('all');
    setSearch('');
    setSort('featured');
    setMaxPrice(100000);
    setDealsOnly(false);
    setPage(1);
    setSearchParams({});
  };

  const filterPanel = (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
          Filters
        </h3>
        <button
          type="button"
          onClick={resetFilters}
          className="text-xs font-medium text-brand-600 hover:underline"
        >
          Reset all
        </button>
      </div>

      {/* Category */}
      <div>
        <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Category
        </p>
        <div className="space-y-1">
          {[
            { slug: 'all', name: 'All Categories', count: allProducts.length },
            ...categories.map((c) => ({
              slug: c.slug,
              name: formatCategoryLabel(c.name),
              count: allProducts.filter((p) => p.category === c.slug).length,
            })),
          ].map((item) => (
            <button
              key={item.slug}
              type="button"
              onClick={() => handleCategoryChange(item.slug)}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                category === item.slug
                  ? 'bg-blue-50 font-semibold text-blue-700'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <span className="truncate">{item.name}</span>
              <span
                className={`ml-2 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                  category === item.slug
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {item.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Live Mapped Subcategories (GET /subcategories/category/:categoryId) */}
      {activeCategoryObj && subcategoriesList.length > 0 && (
        <div>
          <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
            {formatCategoryLabel(activeCategoryObj.name)} Subcategories
          </p>
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => handleSubcategoryChange('all')}
              className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs font-semibold transition ${
                subcategory === 'all'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
              }`}
            >
              <span>All {formatCategoryLabel(activeCategoryObj.name)}</span>
            </button>
            {subcategoriesList.map((sub) => {
              const isSelected = subcategory === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSubcategoryChange(isSelected ? 'all' : sub.id)}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-1.5 text-left text-xs font-medium transition ${
                    isSelected
                      ? 'bg-blue-600 font-semibold text-white shadow-sm'
                      : 'text-slate-600 hover:bg-blue-50 hover:text-blue-700'
                  }`}
                >
                  <span className="truncate">{sub.name}</span>
                  {isSelected && subLoading && (
                    <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div>
        <div className="mb-2 flex items-center justify-between text-xs">
          <span className="font-semibold uppercase tracking-wider text-slate-500">
            Max Price
          </span>
          <span className="font-bold text-slate-900">
            ₹{maxPrice.toLocaleString('en-IN')}
          </span>
        </div>
        <input
          type="range"
          min="1000"
          max="100000"
          step="1000"
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setPage(1);
          }}
          className="w-full accent-brand-600"
        />
        <div className="mt-1 flex justify-between text-[10px] text-slate-400">
          <span>₹1,000</span>
          <span>₹1,00,000</span>
        </div>
      </div>

      {/* Deals */}
      <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <input
          type="checkbox"
          checked={dealsOnly}
          onChange={(e) => {
            setDealsOnly(e.target.checked);
            setPage(1);
          }}
          className="h-4 w-4 rounded accent-brand-600"
        />
        <span className="text-sm font-medium text-slate-700">
          Special Deals (20%+ off)
        </span>
      </label>
    </div>
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {catalogError && (
        <div role="alert" className="mb-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          Backend error: {catalogError}
        </div>
      )}
      {catalogLoading && (
        <div className="mb-4 rounded-2xl border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-500">
          Loading live products from backend...
        </div>
      )}
      <Breadcrumb
        items={[
          { label: 'Products', to: '/products' },
          ...(activeCategoryObj
            ? [
                {
                  label: formatCategoryLabel(activeCategoryObj.name),
                  to: `/products?category=${activeCategoryObj.slug}`,
                },
              ]
            : []),
          ...(subcategory !== 'all'
            ? [{ label: activeSubcategoryObj?.name || 'Subcategory' }]
            : []),
        ]}
      />

      {/* Hero Banner — Dynamic: Category Image Fade / Special Deals / All Products */}
      <section
        className={`relative mb-5 overflow-hidden rounded-2xl shadow-md sm:rounded-3xl ${
          dealsOnly && !activeCategoryObj
            ? 'bg-gradient-to-br from-[#1b0b2e] via-[#0c1d3c] to-[#071834]'
            : 'bg-[#071834]'
        }`}
      >
        {/* Right-aligned Category Image blended seamlessly into Navy */}
        {activeCategoryObj && (activeCategoryObj.image || activeCategoryObj.fallbackImage) && (
          <>
            <img
              src={activeCategoryObj.image || activeCategoryObj.fallbackImage}
              alt={formatCategoryLabel(activeCategoryObj.name)}
              onError={(e) => {
                if (
                  activeCategoryObj.fallbackImage &&
                  e.currentTarget.src !== activeCategoryObj.fallbackImage
                ) {
                  e.currentTarget.src = activeCategoryObj.fallbackImage;
                }
              }}
              className="pointer-events-none absolute inset-y-0 right-0 h-full w-full object-cover object-center sm:w-[76%]"
            />
            {/* Tight horizontal Navy-to-Transparent blend: strong on left text, clear on right image */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, #071834 0%, #071834 26%, rgba(7, 24, 52, 0.72) 40%, rgba(7, 24, 52, 0.18) 54%, transparent 66%)',
              }}
            />
          </>
        )}

        {/* Ambient Glow for Special Deals / All Products (when no category image) */}
        {!activeCategoryObj && (
          <>
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full blur-3xl ${
                dealsOnly ? 'bg-rose-500/25' : 'bg-blue-500/20'
              }`}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full blur-3xl ${
                dealsOnly ? 'bg-amber-400/20' : 'bg-indigo-500/15'
              }`}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 opacity-[0.06]"
              style={{
                backgroundImage:
                  'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
                backgroundSize: '22px 22px',
              }}
            />
          </>
        )}

        <div className="relative flex min-h-[140px] flex-col justify-between gap-5 px-5 py-7 sm:min-h-[190px] sm:flex-row sm:items-center sm:px-10 sm:py-9 lg:min-h-[210px]">
          <div className="max-w-xl">
            {dealsOnly && !activeCategoryObj && (
              <span className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-rose-200 backdrop-blur-sm">
                <Flame className="h-3.5 w-3.5 text-amber-300" />
                Hot Offers · 20%+ Off
              </span>
            )}
            <h1 className="max-w-lg text-2xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[44px]">
              {activeCategoryObj
                ? formatCategoryLabel(activeCategoryObj.name)
                : dealsOnly
                ? 'Special Deals'
                : 'All Products'}
            </h1>
            <p className="mt-1.5 max-w-md text-xs text-slate-200 sm:mt-2.5 sm:text-base">
              {activeCategoryObj
                ? DEFAULT_CATEGORY_SUBTITLES[activeCategoryObj.slug?.toLowerCase()] ||
                  activeCategoryObj.description ||
                  `Explore quality products in ${formatCategoryLabel(activeCategoryObj.name)}`
                : dealsOnly
                ? 'Exclusive savings on Electronics, Electricals & Furniture — grab them while stocks last.'
                : 'Electronics, electrical essentials and furniture for modern homes'}
            </p>
          </div>

          {/* Dynamic Deals Highlight Cards (Right side on Special Deals) */}
          {dealsOnly && !activeCategoryObj && (
            <div className="flex shrink-0 items-center gap-3 sm:gap-4">
              {maxDealDiscount > 0 && (
                <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-center backdrop-blur-md">
                  <span className="flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-amber-300">
                    <Percent className="h-3 w-3" />
                    Up To
                  </span>
                  <span className="mt-0.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
                    {maxDealDiscount}% OFF
                  </span>
                </div>
              )}
              <div className="flex flex-col items-center rounded-2xl border border-white/15 bg-white/10 px-5 py-3.5 text-center backdrop-blur-md">
                <span className="text-[10px] font-bold uppercase tracking-wider text-rose-200">
                  Live Deals
                </span>
                <span className="mt-0.5 text-2xl font-black tracking-tight text-white sm:text-3xl">
                  {filteredProducts.length}
                </span>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Horizontal Category Tabs Bar (Reference Style) */}
      {categories.length > 0 && (
        <div className="no-scrollbar mb-6 overflow-x-auto border-b border-slate-200 bg-white">
          <div className="flex min-w-max items-center divide-x divide-slate-200/80">
            <button
              type="button"
              onClick={() => handleCategoryChange('all')}
              className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold transition sm:px-6 ${
                category === 'all'
                  ? 'text-blue-600'
                  : 'text-slate-700 hover:text-slate-950'
              }`}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" />
              <span>All Categories</span>
              {category === 'all' && (
                <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-blue-600" />
              )}
            </button>

            {categories.map((cat) => {
              const isSelected = category === cat.slug;
              const label = formatCategoryLabel(cat.name);
              const CatIcon = getCategoryIcon(cat.slug || cat.name);
              return (
                <button
                  key={cat.id || cat.slug}
                  type="button"
                  onClick={() => handleCategoryChange(cat.slug)}
                  className={`relative inline-flex items-center gap-2 px-4 py-3 text-sm font-semibold transition sm:px-6 ${
                    isSelected
                      ? 'text-blue-600'
                      : 'text-slate-700 hover:text-slate-950'
                  }`}
                >
                  <CatIcon className="h-4 w-4 shrink-0" />
                  <span>{label}</span>
                  {isSelected && (
                    <span className="absolute inset-x-0 bottom-0 h-[3px] rounded-t-full bg-blue-600" />
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Toolbar: Count + Search only (No Filters / Sort buttons) */}
      <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5">
          <h2 className="text-base font-extrabold text-slate-900 sm:text-lg">
            {filteredProducts.length} Product{filteredProducts.length === 1 ? '' : 's'}
            {activeCategoryObj ? ` in ${formatCategoryLabel(activeCategoryObj.name)}` : ''}
            {subcategory !== 'all' && activeSubcategoryObj
              ? ` · ${activeSubcategoryObj.name}`
              : ''}
          </h2>
          {subLoading && (
            <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
          )}
        </div>

        <div className="flex items-center gap-2.5">
          <div className="relative flex-1 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder={
                activeCategoryObj
                  ? `Search within ${formatCategoryLabel(activeCategoryObj.name)}...`
                  : 'Search products, SKU...'
              }
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none sm:w-64"
            />
          </div>
        </div>
      </div>

      {/* Custom Mobile Subcategories Dropdown (Stays inside viewport, smooth scroll) */}
      {subcategoriesList.length > 0 && (
        <div ref={mobileSubRef} className="relative mb-5 lg:hidden">
          <button
            type="button"
            aria-expanded={showMobileSubDropdown}
            aria-haspopup="listbox"
            onClick={() => setShowMobileSubDropdown((v) => !v)}
            className={`flex w-full items-center justify-between rounded-xl border bg-white px-3.5 py-2.5 text-sm font-medium shadow-sm transition ${
              showMobileSubDropdown
                ? 'border-blue-500 text-slate-900 ring-2 ring-blue-100'
                : 'border-slate-200 text-slate-700'
            }`}
          >
            <span className="truncate">
              {subcategory === 'all'
                ? `All${activeCategoryObj ? ` ${formatCategoryLabel(activeCategoryObj.name)}` : ' Subcategories'}`
                : activeSubcategoryObj?.name || 'Subcategory'}
            </span>
            <span className="ml-2 flex shrink-0 items-center gap-1.5">
              {subLoading && (
                <Loader2 className="h-3.5 w-3.5 animate-spin text-blue-600" />
              )}
              <ChevronDown
                className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
                  showMobileSubDropdown ? 'rotate-180 text-blue-600' : ''
                }`}
              />
            </span>
          </button>

          {showMobileSubDropdown && (
            <div
              role="listbox"
              className="absolute inset-x-0 top-full z-40 mt-1.5 max-h-60 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-xl"
            >
              <button
                type="button"
                role="option"
                aria-selected={subcategory === 'all'}
                onClick={() => {
                  handleSubcategoryChange('all');
                  setShowMobileSubDropdown(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                  subcategory === 'all'
                    ? 'bg-blue-50 font-semibold text-blue-700'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span>
                  All{activeCategoryObj ? ` ${formatCategoryLabel(activeCategoryObj.name)}` : ' Subcategories'}
                </span>
                {subcategory === 'all' && <Check className="h-4 w-4 shrink-0 text-blue-600" />}
              </button>

              {subcategoriesList.map((sub) => {
                const isSelected = subcategory === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => {
                      handleSubcategoryChange(isSelected ? 'all' : sub.id);
                      setShowMobileSubDropdown(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                      isSelected
                        ? 'bg-blue-50 font-semibold text-blue-700'
                        : 'text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="truncate">{sub.name}</span>
                    {isSelected && <Check className="h-4 w-4 shrink-0 text-blue-600" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Main Layout: Left Filters Sidebar (Subcategories + Max Price + Deals) + Right Product Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Sidebar (Desktop) */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-28 space-y-6 rounded-2xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase tracking-wider text-slate-900">
                Filters
              </h3>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-medium text-blue-600 hover:underline"
              >
                Reset all
              </button>
            </div>

            {/* Subcategory List */}
            <div>
              <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                {activeCategoryObj
                  ? `${formatCategoryLabel(activeCategoryObj.name)} Subcategories`
                  : 'Subcategories'}
              </p>
              <div className="max-h-60 space-y-1 overflow-y-auto pr-1">
                <button
                  type="button"
                  onClick={() => handleSubcategoryChange('all')}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-sm font-medium transition ${
                    subcategory === 'all'
                      ? 'bg-slate-100 font-semibold text-slate-900'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <span>
                    All{activeCategoryObj ? ` ${formatCategoryLabel(activeCategoryObj.name)}` : ' Subcategories'}
                  </span>
                </button>

                {subcategoriesList.map((sub) => {
                  const isSelected = subcategory === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handleSubcategoryChange(isSelected ? 'all' : sub.id)}
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                        isSelected
                          ? 'bg-blue-50 font-semibold text-blue-700'
                          : 'text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span className="truncate">{sub.name}</span>
                      {isSelected && subLoading && (
                        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin text-blue-600" />
                      )}
                    </button>
                  );
                })}

                {subcategoriesList.length === 0 && (
                  <p className="px-3 py-2 text-xs text-slate-400">
                    No subcategories available.
                  </p>
                )}
              </div>
            </div>

            {/* Price Range */}
            <div>
              <div className="mb-2 flex items-center justify-between text-xs">
                <span className="font-semibold uppercase tracking-wider text-slate-500">
                  Max Price
                </span>
                <span className="font-bold text-slate-900">
                  ₹{maxPrice.toLocaleString('en-IN')}
                </span>
              </div>
              <input
                type="range"
                min="1000"
                max="100000"
                step="1000"
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(Number(e.target.value));
                  setPage(1);
                }}
                className="w-full accent-slate-800"
              />
              <div className="mt-1 flex justify-between text-[10px] text-slate-400">
                <span>₹1,000</span>
                <span>₹1,00,000</span>
              </div>
            </div>

            {/* Special Deals */}
            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
              <input
                type="checkbox"
                checked={dealsOnly}
                onChange={(e) => {
                  setDealsOnly(e.target.checked);
                  setPage(1);
                }}
                className="h-4 w-4 rounded accent-blue-600"
              />
              <span className="text-sm font-medium text-slate-700">
                Special Deals (20%+ off)
              </span>
            </label>
          </div>
        </aside>

        {/* Product Grid */}
        <div className="lg:col-span-9">
          {paginatedProducts.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No matching products found"
              description="Try selecting another subcategory or searching with a different keyword."
              actionLabel="Browse All Products"
              actionTo="/products"
            />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                {paginatedProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => setPage((p) => p - 1)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setPage(num)}
                      className={`h-9 w-9 rounded-xl text-sm font-semibold transition ${
                        page === num
                          ? 'bg-brand-600 text-white'
                          : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {num}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => setPage((p) => p + 1)}
                    className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
