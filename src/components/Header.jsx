import React, { useMemo, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ChevronDown,
  Heart,
  Home,
  Info,
  LayoutGrid,
  Mail,
  Menu,
  Search,
  ShoppingCart,
  Sparkles,
  Tag,
  User,
  Users,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { productService } from '../services/productService';
import { formatINR, getCategoryFallback } from '../services/mockData';

export default function Header() {
  const { isApiMode, cartCount, wishlist, isLoggedIn, customer, products: allProducts = [] } = useStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [productsMenuOpen, setProductsMenuOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const inputRef = useRef(null);

  const isDealsActive =
    location.pathname === '/products' &&
    new URLSearchParams(location.search).get('deals') === 'true';
  const isProductsActive =
    location.pathname.startsWith('/products') && !isDealsActive;

  const suggestions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          (p.sku && p.sku.toLowerCase().includes(q))
      )
      .slice(0, 6);
  }, [allProducts, searchQuery]);

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchQuery.trim();
    navigate(q ? `/products?search=${encodeURIComponent(q)}` : '/products');
    setShowSuggestions(false);
    setMobileMenuOpen(false);
  };

  const getNavClass = (isActive) =>
    `whitespace-nowrap text-sm transition-colors pb-0.5 ${
      isActive
        ? 'border-b-2 border-blue-600 font-semibold text-blue-600'
        : 'border-b-2 border-transparent font-medium text-slate-800 hover:text-blue-600'
    }`;

  const navLinkClass = ({ isActive }) => getNavClass(isActive);

  return (
    <header className="header-3d sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      {/* Top Announcement Bar */}
      <div className="bg-navy-900 text-slate-200">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-1.5 text-[11px] sm:px-6 sm:text-xs lg:px-8">
          <div className="flex min-w-0 items-center gap-1.5 sm:gap-2">
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-400" />
            <span className="truncate">
              Free delivery above ₹5,000
              {!isApiMode && (
                <>
                  {' '}· Code <strong className="text-white">WELCOME10</strong> /{' '}
                  <strong className="text-white">HOME15</strong>
                </>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:gap-4 sm:px-6 sm:py-3 lg:px-8">
        {/* Brand */}
        <Link to="/" className="flex min-w-0 shrink-0 items-center" aria-label="BHOOMIMART Home">
          <img
            src="/bhoomi-black(1).webp"
            alt="BHOOMIMART"
            className="h-8 w-auto object-contain sm:h-10"
          />
        </Link>

        {/* Pill-Shaped Rounded Search Bar with Live Suggestions (Desktop) */}
        <form
          onSubmit={handleSearch}
          className="relative hidden max-w-xl flex-1 md:block"
        >
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[#70757A]" />
            <input
              ref={inputRef}
              type="text"
              value={searchQuery}
              onFocus={() => setShowSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSuggestions(true);
              }}
              placeholder="Search TVs, ACs, fans, LED lights, MCB, sofas, beds, wardrobes..."
              className="h-11 w-full rounded-full border border-[#E0E0E0] bg-[#F1F3F6] pl-11 pr-24 text-sm text-[#212121] placeholder:text-[#70757A] transition focus:border-brand-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-600/20"
            />
            {searchQuery && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery('');
                  inputRef.current?.focus();
                }}
                className="absolute right-[5.1rem] top-1/2 -translate-y-1/2 rounded-full p-1 text-[#70757A] hover:text-[#212121]"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
            <button
              type="submit"
              className="absolute right-1 top-1/2 h-9 -translate-y-1/2 rounded-full bg-brand-600 px-4 text-xs font-semibold text-white transition hover:bg-brand-700"
            >
              Search
            </button>
          </div>

          {/* Live Dynamic Suggestions Dropdown */}
          {showSuggestions && searchQuery.trim() && (
            <div className="absolute left-0 right-0 top-full z-50 mt-1.5 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl">
              {suggestions.length === 0 ? (
                <div className="px-4 py-4 text-center text-xs text-slate-500">
                  No products matching &ldquo;{searchQuery}&rdquo;
                </div>
              ) : (
                <ul className="divide-y divide-slate-100">
                  {suggestions.map((p) => (
                    <li key={p.id}>
                      <Link
                        to={`/products/${p.id}`}
                        onMouseDown={() => setShowSuggestions(false)}
                        className="flex items-center gap-3 px-3.5 py-2.5 transition hover:bg-slate-50"
                      >
                        <img
                          src={p.image}
                          alt={p.name}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getCategoryFallback(p.category);
                          }}
                          className="h-10 w-12 shrink-0 rounded-lg bg-slate-100 object-cover"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-900">
                            {p.name}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {p.categoryLabel} · {p.subcategory} · {p.brand}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-bold text-slate-900">
                          {formatINR(p.price)}
                        </span>
                      </Link>
                    </li>
                  ))}
                  <li>
                    <button
                      type="submit"
                      className="w-full bg-slate-50 py-2 text-center text-xs font-semibold text-brand-600 hover:bg-brand-50"
                    >
                      View all results for &ldquo;{searchQuery}&rdquo;
                    </button>
                  </li>
                </ul>
              )}
            </div>
          )}
        </form>

        {/* Actions */}
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-800 transition hover:bg-slate-100 sm:h-10 sm:w-10"
          >
            <Heart className="h-[19px] w-[19px] shrink-0 sm:h-5 sm:w-5" strokeWidth={1.9} />
            {wishlist.length > 0 && (
              <span className="absolute right-0.5 top-0.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
                {wishlist.length}
              </span>
            )}
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping Cart"
            className="relative flex h-9 w-9 shrink-0 items-center justify-center gap-2 rounded-xl text-slate-800 transition hover:bg-slate-100 sm:h-10 sm:w-auto sm:px-2.5"
          >
            <span className="relative flex items-center justify-center">
              <ShoppingCart className="h-[19px] w-[19px] shrink-0 sm:h-5 sm:w-5" strokeWidth={1.9} />
              {cartCount > 0 && (
                <span className="absolute -right-2 -top-1.5 flex h-4 min-w-[1rem] items-center justify-center rounded-full bg-rose-500 px-1 text-[9px] font-bold leading-none text-white ring-2 ring-white">
                  {cartCount}
                </span>
              )}
            </span>
            <span className="hidden text-sm font-medium lg:inline">Cart</span>
          </Link>

          <Link
            to="/account"
            aria-label="Customer Account"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-800 transition hover:bg-slate-100 sm:h-10 sm:w-10"
          >
            <User className="h-[19px] w-[19px] shrink-0 sm:h-5 sm:w-5" strokeWidth={1.9} />
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="ml-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-800 transition hover:bg-slate-100 md:hidden"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? (
              <X className="h-[19px] w-[19px] shrink-0" strokeWidth={2} />
            ) : (
              <Menu className="h-[19px] w-[19px] shrink-0" strokeWidth={2} />
            )}
          </button>
        </div>
      </div>

      {/* Category Navigation Strip */}
      <nav className="hidden border-t border-slate-100 bg-white md:block">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-7">
            <NavLink to="/" end className={navLinkClass}>
              Home
            </NavLink>

            {/* Products Dropdown with 3 Categories */}
            <div
              className="relative"
              onMouseEnter={() => setProductsMenuOpen(true)}
              onMouseLeave={() => setProductsMenuOpen(false)}
            >
              <button
                type="button"
                onClick={() => setProductsMenuOpen((v) => !v)}
                aria-haspopup="menu"
                aria-expanded={productsMenuOpen}
                className={`inline-flex items-center gap-1 ${getNavClass(isProductsActive)}`}
              >
                <span>Products</span>
                <ChevronDown
                  className={`h-4 w-4 transition-transform duration-150 ${
                    productsMenuOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {productsMenuOpen && (
                <div className="absolute left-0 top-full z-50 w-56 pt-2">
                  <div
                    role="menu"
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl"
                  >
                    <Link
                      to="/products"
                      role="menuitem"
                      onClick={() => setProductsMenuOpen(false)}
                      className="flex items-center justify-between px-4 py-2.5 text-sm font-semibold text-slate-800 transition hover:bg-slate-50 hover:text-brand-600"
                    >
                      <span>All Products</span>
                      <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                        {allProducts.length}
                      </span>
                    </Link>
                    <div className="my-1 border-t border-slate-100" />
                    <Link
                      to="/products?category=electronics"
                      role="menuitem"
                      onClick={() => setProductsMenuOpen(false)}
                      className="block px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-blue-50 hover:text-blue-600"
                    >
                      Electronics
                    </Link>
                    <Link
                      to="/products?category=electrical"
                      role="menuitem"
                      onClick={() => setProductsMenuOpen(false)}
                      className="block px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-amber-50 hover:text-amber-700"
                    >
                      Electrical
                    </Link>
                    <Link
                      to="/products?category=furniture"
                      role="menuitem"
                      onClick={() => setProductsMenuOpen(false)}
                      className="block px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700"
                    >
                      Furniture
                    </Link>
                  </div>
                </div>
              )}
            </div>

            <Link
              to="/products?deals=true"
              className={getNavClass(isDealsActive)}
            >
              Special Deals
            </Link>
            <NavLink to="/about" className={navLinkClass}>
              About Us
            </NavLink>
            <NavLink to="/contact" className={navLinkClass}>
              Contact Us
            </NavLink>
          </div>
        </div>
      </nav>

      {/* Mobile Search & Menu */}
      {mobileMenuOpen && (
        <div className="border-t border-slate-200 bg-white px-4 pb-5 pt-3.5 shadow-lg md:hidden">
          {/* Embedded Pill Search Bar */}
          <form onSubmit={handleSearch} className="relative mb-4">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products, brands..."
              className="h-11 w-full rounded-full border border-slate-200 bg-slate-50 pl-10 pr-20 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/15"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 h-8 -translate-y-1/2 rounded-full bg-blue-600 px-4 text-xs font-semibold text-white transition hover:bg-blue-700"
            >
              Search
            </button>
          </form>

          {/* Primary Navigation */}
          <div className="flex flex-col space-y-1">
            <Link
              to="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                location.pathname === '/'
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Home className="h-4 w-4 shrink-0" />
              <span>Home</span>
            </Link>

            <button
              type="button"
              onClick={() => setMobileProductsOpen((v) => !v)}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isProductsActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-800 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center gap-3">
                <LayoutGrid className="h-4 w-4 shrink-0" />
                <span>Products</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                  mobileProductsOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            {mobileProductsOpen && (
              <div className="ml-5 flex flex-col space-y-0.5 border-l-2 border-slate-100 pl-3 py-1">
                <Link
                  to="/products"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setMobileProductsOpen(false);
                  }}
                  className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <span>All Products</span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-600">
                    {allProducts.length}
                  </span>
                </Link>
                {[
                  { label: 'Electronics', to: '/products?category=electronics', dot: 'bg-blue-500' },
                  { label: 'Electrical', to: '/products?category=electrical', dot: 'bg-amber-500' },
                  { label: 'Furniture', to: '/products?category=furniture', dot: 'bg-emerald-500' },
                ].map((item) => (
                  <Link
                    key={item.to}
                    to={item.to}
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setMobileProductsOpen(false);
                    }}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  >
                    <span className={`h-2 w-2 rounded-full ${item.dot}`} />
                    <span>{item.label}</span>
                  </Link>
                ))}
              </div>
            )}

            <Link
              to="/products?deals=true"
              onClick={() => setMobileMenuOpen(false)}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                isDealsActive
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-slate-800 hover:bg-slate-50'
              }`}
            >
              <Tag className="h-4 w-4 shrink-0" />
              <span>Special Deals</span>
            </Link>
          </div>

          {/* Secondary Links */}
          <div className="my-3 border-t border-slate-100" />
          <div className="flex flex-col space-y-1">
            {[
              { label: 'Our Team', to: '/team', icon: Users },
              { label: 'About Us', to: '/about', icon: Info },
              { label: 'Contact Us', to: '/contact', icon: Mail },
            ].map((item) => {
              const active = location.pathname === item.to;
              const ItemIcon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                    active
                      ? 'bg-blue-50 text-blue-600 font-semibold'
                      : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                  }`}
                >
                  <ItemIcon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
}
