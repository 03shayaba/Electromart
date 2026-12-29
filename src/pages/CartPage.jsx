import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Loader2,
  Minus,
  Plus,
  ShoppingCart,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { couponsApi, normalizeCoupon } from '../services/api';
import { formatINR, getCategoryFallback } from '../services/mockData';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/EmptyState';

export default function CartPage() {
  const {
    cart,
    isLoggedIn,
    subtotal,
    productSavings,
    appliedCoupon,
    couponDiscount,
    shippingFee,
    totalAmount,
    updateCartQuantity,
    removeFromCart,
    moveToWishlist,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useStore();

  const [coupons, setCoupons] = useState([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [couponsError, setCouponsError] = useState('');
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);
  const [applyingCode, setApplyingCode] = useState('');

  useEffect(() => {
    let active = true;
    setCouponsLoading(true);
    setCouponsError('');
    couponsApi
      .list()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setCoupons(list.map(normalizeCoupon).filter((c) => c && c.code && c.isActive));
      })
      .catch((err) => {
        if (active) {
          setCoupons([]);
          setCouponsError(
            err?.status === 403
              ? 'Coupons list requires backend access for customers (403 Forbidden).'
              : err?.message || 'Could not load coupons.'
          );
        }
      })
      .finally(() => {
        if (active) setCouponsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isLoggedIn]);

  const handleApplyCoupon = async (rawCode) => {
    const code = String(rawCode || couponInput).trim().toUpperCase();
    if (!code) {
      setCouponMsg({ ok: false, message: 'Please enter a coupon code.' });
      return;
    }
    if (!isLoggedIn) {
      setCouponMsg({ ok: false, message: 'Please sign in to apply a coupon.' });
      return;
    }
    setApplyingCode(code);
    setCouponMsg(null);
    try {
      const res = await applyCoupon(code, subtotal);
      setCouponMsg(res);
      if (res?.ok) setCouponInput('');
    } finally {
      setApplyingCode('');
    }
  };

  if (cart.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
        <Breadcrumb items={[{ label: 'Shopping Cart' }]} />
        <EmptyState
          icon={ShoppingCart}
          title="Your shopping cart is empty"
          description="Explore our Electronics, Electrical lighting, and Furniture collections to add items to your cart."
          actionLabel="Start Shopping"
          actionTo="/products"
        />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: 'Shopping Cart' }]} />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold text-slate-900 sm:text-3xl">
          Shopping Cart ({cart.reduce((s, i) => s + i.quantity, 0)} items)
        </h1>
        <button
          type="button"
          onClick={clearCart}
          className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {/* Cart Items */}
        <div className="space-y-4 lg:col-span-2">
          {cart.map((item) => (
            <div
              key={item.id}
              className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:flex-row sm:items-center"
            >
              <Link
                to={`/products/${item.id}`}
                className="h-28 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-24 sm:w-32"
              >
                <img
                  src={item.image || getCategoryFallback(item.category)}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getCategoryFallback(item.category);
                  }}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {item.categoryLabel} · {item.brand}
                </p>
                <Link
                  to={`/products/${item.id}`}
                  className="mt-0.5 block truncate text-sm font-bold text-slate-900 hover:text-brand-600"
                >
                  {item.name}
                </Link>
                <div className="mt-1.5 flex items-baseline gap-2">
                  <span className="text-base font-bold text-slate-900">
                    {formatINR(item.price)}
                  </span>
                  {item.mrp > item.price && (
                    <span className="text-xs text-slate-400 line-through">
                      {formatINR(item.mrp)}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                <div className="flex items-center rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, item.quantity - 1)}
                    aria-label={`Decrease quantity of ${item.name}`}
                    className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm font-semibold">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    disabled={item.quantity >= (item.stock || 99)}
                    onClick={() => updateCartQuantity(item.id, item.quantity + 1)}
                    aria-label={`Increase quantity of ${item.name}`}
                    className="flex h-8 w-8 items-center justify-center text-slate-600 hover:bg-slate-50 disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => moveToWishlist(item)}
                    className="text-xs font-medium text-brand-600 hover:underline"
                  >
                    Move to Wishlist
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.id)}
                    className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary + Live Coupons */}
        <div className="h-fit space-y-5 rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">Order Summary</h2>

          {/* Coupons Section */}
          <div className="space-y-3 border-t border-slate-100 pt-4">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
              <Tag className="h-3.5 w-3.5 text-brand-600" />
              Coupons &amp; Offers
            </div>

            {appliedCoupon ? (
              <div className="flex items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs">
                <div className="flex items-center gap-2 text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                  <span>
                    <strong>{appliedCoupon.code}</strong> applied
                    {couponDiscount > 0 ? ` (−${formatINR(couponDiscount)})` : ''}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    removeCoupon();
                    setCouponMsg(null);
                  }}
                  aria-label="Remove coupon"
                  className="rounded-md p-1 text-emerald-700 hover:bg-emerald-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => {
                    setCouponInput(e.target.value.toUpperCase());
                    if (couponMsg) setCouponMsg(null);
                  }}
                  placeholder="Enter coupon code"
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-900 placeholder:normal-case placeholder:font-normal focus:border-brand-500 focus:outline-none"
                />
                <button
                  type="button"
                  disabled={Boolean(applyingCode)}
                  onClick={() => handleApplyCoupon()}
                  className="inline-flex shrink-0 items-center justify-center rounded-xl bg-navy-900 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                >
                  {applyingCode === couponInput.trim().toUpperCase() && applyingCode ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    'Apply'
                  )}
                </button>
              </div>
            )}

            {couponMsg && (
              <p
                className={`text-xs font-medium ${
                  couponMsg.ok ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {couponMsg.message}
              </p>
            )}

            {/* Available Live Coupons List (GET /coupons) */}
            {couponsLoading ? (
              <p className="text-[11px] text-slate-400">Loading available coupons...</p>
            ) : couponsError ? (
              <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-[11px] font-medium text-amber-800">
                {couponsError}
              </p>
            ) : (
              coupons.length > 0 && (
                <div className="space-y-2 pt-1">
                  <p className="text-[11px] font-semibold text-slate-500">
                    Available Coupons ({coupons.length})
                  </p>
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-0.5">
                    {coupons.map((cp) => {
                      const isApplied = appliedCoupon?.code === cp.code;
                      const minMissing = Math.max(0, cp.minOrderAmount - subtotal);
                      const isEligible = minMissing === 0;
                      const discountLabel =
                        cp.discountType === 'percentage'
                          ? `${cp.discountValue}% OFF`
                          : `${formatINR(cp.discountValue)} OFF`;

                      return (
                        <div
                          key={cp.id}
                          className={`flex items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-2.5 text-xs ${
                            isApplied
                              ? 'border-emerald-300 bg-emerald-50/70'
                              : isEligible
                              ? 'border-slate-300 bg-slate-50/70'
                              : 'border-slate-200 bg-slate-50/40 opacity-75'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="rounded bg-white px-2 py-0.5 font-mono text-[11px] font-extrabold text-slate-900 ring-1 ring-slate-200">
                                {cp.code}
                              </span>
                              <span className="font-bold text-emerald-700">{discountLabel}</span>
                            </div>
                            <p className="mt-1 text-[11px] text-slate-500">
                              {cp.minOrderAmount > 0
                                ? isEligible
                                  ? `Min. order ${formatINR(cp.minOrderAmount)}`
                                  : `Add ${formatINR(minMissing)} more to unlock`
                                : 'Valid on all orders'}
                              {cp.maxDiscount ? ` · Up to ${formatINR(cp.maxDiscount)}` : ''}
                            </p>
                          </div>

                          <button
                            type="button"
                            disabled={isApplied || !isEligible || applyingCode === cp.code}
                            onClick={() => handleApplyCoupon(cp.code)}
                            className={`shrink-0 rounded-lg px-3 py-1.5 text-[11px] font-bold transition ${
                              isApplied
                                ? 'bg-emerald-600 text-white'
                                : isEligible
                                ? 'bg-brand-600 text-white hover:bg-brand-700'
                                : 'cursor-not-allowed bg-slate-200 text-slate-500'
                            }`}
                          >
                            {applyingCode === cp.code ? (
                              <Loader2 className="h-3 w-3 animate-spin" />
                            ) : isApplied ? (
                              'Applied'
                            ) : (
                              'Apply'
                            )}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )
            )}
          </div>

          {/* Totals */}
          <div className="space-y-3 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span className="font-semibold text-slate-900">{formatINR(subtotal)}</span>
            </div>
            {productSavings > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>MRP Savings</span>
                <span className="font-semibold">-{formatINR(productSavings)}</span>
              </div>
            )}
            {appliedCoupon && couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon Discount ({appliedCoupon.code})</span>
                <span className="font-semibold">-{formatINR(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span>Delivery</span>
              <span className="font-semibold text-slate-900">
                {shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}
              </span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>Total</span>
              <span>{formatINR(totalAmount)}</span>
            </div>
          </div>

          <Link
            to="/checkout"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
          >
            Proceed to Checkout
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
