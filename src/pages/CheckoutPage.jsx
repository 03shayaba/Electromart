import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ChevronDown, Loader2, Lock, MapPin, Tag, Truck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { couponsApi, normalizeCoupon } from '../services/api';
import { formatINR, getCategoryFallback } from '../services/mockData';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/EmptyState';

export default function CheckoutPage() {
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const isBuyNow = searchParams.get('mode') === 'buynow';
  const loginRedirectUrl = `/account?redirect=${encodeURIComponent(location.pathname + location.search)}`;

  const {
    isApiMode,
    isLoggedIn,
    cart,
    buyNowItem,
    customer,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    addCustomerAddress,
    placeDemoOrder,
    apiError,
  } = useStore();

  const checkoutItems = useMemo(() => {
    if (isBuyNow && buyNowItem) return [buyNowItem];
    return cart;
  }, [isBuyNow, buyNowItem, cart]);

  const subtotal = checkoutItems.reduce((sum, i) => sum + i.price * i.quantity, 0);
  const couponDiscount = appliedCoupon
    ? Number.isFinite(Number(appliedCoupon.discountAmount)) && Number(appliedCoupon.discountAmount) > 0
      ? Number(appliedCoupon.discountAmount)
      : Math.round((subtotal * (Number(appliedCoupon.discountPercent) || 0)) / 100)
    : 0;
  const shippingFee = subtotal === 0 || subtotal >= 5000 ? 0 : 299;
  const totalAmount = Math.max(0, subtotal - couponDiscount + shippingFee);

  const [form, setForm] = useState({
    fullName: customer.name || '',
    phone: customer.phone || '',
    line1: customer.addresses?.[0]?.line1 || '',
    city: customer.addresses?.[0]?.city || '',
    state: customer.addresses?.[0]?.state || '',
    pincode: customer.addresses?.[0]?.pincode || '',
    paymentMethod: 'Card / UPI',
  });
  const [placedOrder, setPlacedOrder] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState(null);
  const [couponOpen, setCouponOpen] = useState(true);
  const [availableCoupons, setAvailableCoupons] = useState([]);
  const [applyingCode, setApplyingCode] = useState('');

  useEffect(() => {
    let active = true;
    couponsApi
      .list()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setAvailableCoupons(
          list.map(normalizeCoupon).filter((c) => c && c.code && c.isActive)
        );
      })
      .catch(() => {
        if (active) setAvailableCoupons([]);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleApplyCoupon = async (rawCode) => {
    const code = String(rawCode ?? couponInput).trim().toUpperCase();
    if (!code) {
      setCouponMsg({ ok: false, message: 'Please enter a coupon code.' });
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

  if (placedOrder) {
    const orderId = placedOrder.id || placedOrder._id || '';
    const orderItemsList = Array.isArray(placedOrder.items) ? placedOrder.items : [];
    const orderItemCount = orderItemsList.reduce((s, i) => s + Number(i.quantity || 1), 0);
    const itemsSubtotal = orderItemsList.reduce(
      (s, i) => s + Number(i.price || 0) * Number(i.quantity || 1),
      0
    );
    const orderSubtotal = Number.isFinite(Number(placedOrder.subtotal))
      ? Number(placedOrder.subtotal)
      : itemsSubtotal;
    const orderDiscount = Number.isFinite(
      Number(placedOrder.discount ?? placedOrder.discountAmount)
    )
      ? Number(placedOrder.discount ?? placedOrder.discountAmount)
      : 0;
    const rawShipping =
      placedOrder.shippingFee ?? placedOrder.shipping ?? placedOrder.deliveryCharge;
    const orderShipping = Number.isFinite(Number(rawShipping))
      ? Number(rawShipping)
      : orderSubtotal >= 5000 || orderSubtotal === 0
      ? 0
      : 299;
    const rawTotal =
      placedOrder.total ??
      placedOrder.totalAmount ??
      placedOrder.finalAmount ??
      placedOrder.grandTotal;
    const orderAmount = Number.isFinite(Number(rawTotal))
      ? Number(rawTotal)
      : Math.max(0, orderSubtotal - orderDiscount + orderShipping);
    const orderStatus = placedOrder.orderStatus || placedOrder.status || 'pending';

    return (
      <div className="mx-auto max-w-2xl px-4 py-8 text-center sm:px-6 sm:py-14">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
            <CheckCircle2 className="h-9 w-9" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
            Order Placed Successfully
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Order ID <strong className="text-slate-900">{orderId}</strong> has been confirmed.
            {isBuyNow && cart.length > 0 && ' Your other cart items remain saved.'}
          </p>
          <div className="mt-6 space-y-2 rounded-2xl bg-slate-50 p-5 text-left text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Items</span>
              <span className="font-semibold text-slate-900">{orderItemCount}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-medium text-slate-800">{formatINR(orderSubtotal)}</span>
            </div>
            {orderDiscount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon Discount</span>
                <span className="font-semibold">-{formatINR(orderDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-slate-500">Shipping</span>
              <span className="font-medium text-slate-800">
                {orderShipping === 0 ? 'FREE' : formatINR(orderShipping)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Payment Mode</span>
              <span className="font-medium text-slate-800">{placedOrder.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Status</span>
              <span className="font-medium capitalize text-brand-600">{orderStatus}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-2.5 text-base font-extrabold text-slate-900">
              <span>Total Amount</span>
              <span>{formatINR(orderAmount)}</span>
            </div>
          </div>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to="/account"
              className="rounded-xl bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
            >
              View Order History
            </Link>
            <Link
              to="/products"
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-8 text-center sm:px-6 sm:py-14">
        <Breadcrumb items={[{ label: 'Cart', to: '/cart' }, { label: 'Checkout' }]} />
        <div className="mt-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-50 text-brand-600">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="mt-5 text-2xl font-extrabold text-slate-900">
            Sign In Required to Checkout
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Please sign in or create an account to complete your order. Your cart items ({checkoutItems.length}) are safely saved.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link
              to={loginRedirectUrl}
              className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Sign In / Create Account
            </Link>
            <Link
              to="/cart"
              className="rounded-xl border border-slate-200 px-6 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to Cart
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (checkoutItems.length === 0) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-12">
        <Breadcrumb items={[{ label: 'Checkout' }]} />
        <EmptyState
          title="No items to check out"
          description="Add products to your cart or use Buy Now on a product detail page."
          actionLabel="Browse Products"
          actionTo="/products"
        />
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      let resolvedAddressId =
        customer.addresses?.[0]?.id || customer.addresses?.[0]?._id || null;

      // If the user has no saved address in DB yet, create one from the checkout form first
      if (!resolvedAddressId) {
        const addrRes = await addCustomerAddress({
          fullName: form.fullName.trim(),
          phone: form.phone.trim(),
          street: form.line1.trim(),
          line1: form.line1.trim(),
          city: form.city.trim(),
          state: form.state.trim(),
          postalCode: form.pincode.trim(),
          pincode: form.pincode.trim(),
          country: 'India',
          isDefault: true,
        });
        if (!addrRes?.ok) {
          return;
        }
        resolvedAddressId = addrRes.data?.id || addrRes.data?._id || null;
      }

      if (!resolvedAddressId) {
        return;
      }

      const address = `${form.line1}, ${form.city}, ${form.state} ${form.pincode}`;
      const order = await placeDemoOrder({
        address,
        addressId: resolvedAddressId,
        paymentMethod: form.paymentMethod,
        customerName: form.fullName,
        phone: form.phone,
        items: checkoutItems,
        mode: isBuyNow && buyNowItem ? 'buynow' : 'cart',
      });
      if (order) setPlacedOrder(order);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb
        items={[
          { label: 'Cart', to: '/cart' },
          { label: isBuyNow ? 'Buy Now Checkout' : 'Checkout' },
        ]}
      />

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        {apiError && (
          <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700 lg:col-span-3">
            {apiError}
          </div>
        )}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <MapPin className="h-5 w-5 text-brand-600" />
              Delivery Address
            </h2>
            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="text-xs font-semibold text-slate-600">Full Name *</label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">Phone Number *</label>
                <input
                  required
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Please enter a valid 10-digit mobile number"
                  placeholder="9876543210"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      phone: e.target.value.replace(/\D/g, '').slice(0, 10),
                    })
                  }
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="text-xs font-semibold text-slate-600">Street Address *</label>
                <input
                  required
                  value={form.line1}
                  onChange={(e) => setForm({ ...form, line1: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">City *</label>
                <input
                  required
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">State *</label>
                <input
                  required
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-600">PIN Code *</label>
                <input
                  required
                  value={form.pincode}
                  onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-brand-500 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
              <Lock className="h-5 w-5 text-brand-600" />
              Payment Method
            </h2>
            <div className="mt-4 space-y-3">
              {[
                'Card / UPI',
                'Cash on Delivery',
              ].map((method) => (
                <label
                  key={method}
                  className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                    form.paymentMethod === method
                      ? 'border-brand-500 bg-brand-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={form.paymentMethod === method}
                    onChange={() => setForm({ ...form, paymentMethod: method })}
                    className="accent-brand-600"
                  />
                  <span className="text-sm font-medium text-slate-800">{method}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Order Review */}
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
          <h2 className="text-lg font-bold text-slate-900">
            Order Review ({checkoutItems.length})
          </h2>
          <div className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
            {checkoutItems.map((item) => (
              <div key={item.id} className="flex items-center gap-3">
                <img
                  src={item.image || getCategoryFallback(item.category)}
                  alt={item.name}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getCategoryFallback(item.category);
                  }}
                  className="h-12 w-14 rounded-lg bg-slate-100 object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-slate-900">
                    {item.name}
                  </p>
                  <p className="text-[11px] text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="text-xs font-bold text-slate-900">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Collapsible Coupon / Promo Code Accordion (Checkout Only) */}
          <div className="mt-5 border-t border-slate-100 pt-4">
            <button
              type="button"
              onClick={() => setCouponOpen((v) => !v)}
              aria-expanded={couponOpen}
              className="flex w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-left transition hover:bg-slate-100"
            >
              <span className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                <Tag className="h-4 w-4 text-brand-600" />
                Have a Promo Code? / Apply Coupon
                {availableCoupons.length > 0 && (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                    {availableCoupons.length}
                  </span>
                )}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-500 transition-transform duration-200 ${
                  couponOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            <div
              className={`grid transition-all duration-200 ease-out ${
                couponOpen ? 'mt-3 grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'
              }`}
            >
              <div className="overflow-hidden">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleApplyCoupon();
                      }
                    }}
                    placeholder={isApiMode ? 'Enter coupon code' : 'WELCOME10 / HOME15'}
                    className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm uppercase focus:border-brand-500 focus:outline-none"
                  />
                  <button
                    type="button"
                    disabled={Boolean(applyingCode)}
                    onClick={() => handleApplyCoupon()}
                    className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                  >
                    Apply
                  </button>
                </div>
                {couponMsg && (
                  <p className={`mt-1.5 text-xs ${couponMsg.ok ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {couponMsg.message}
                  </p>
                )}

                {availableCoupons.length > 0 && (
                  <div className="mt-3 max-h-48 space-y-2 overflow-y-auto pr-0.5">
                    {availableCoupons.map((cp) => {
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
                          className={`flex items-center justify-between gap-2 rounded-xl border border-dashed px-3 py-2 text-xs ${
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
                            <p className="mt-0.5 text-[11px] text-slate-500">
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
                            className={`shrink-0 rounded-lg px-2.5 py-1 text-[11px] font-bold transition ${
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
                )}
              </div>
            </div>

            {appliedCoupon && (
              <div className="mt-2.5 flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-medium text-emerald-700">
                <span>
                  {appliedCoupon.code}
                  {appliedCoupon.discountType === 'percentage' && appliedCoupon.discountPercent
                    ? ` (${appliedCoupon.discountPercent}% off)`
                    : ''}{' '}
                  — -{formatINR(couponDiscount)}
                </span>
                <button
                  type="button"
                  aria-label="Remove coupon"
                  onClick={() => {
                    removeCoupon();
                    setCouponMsg(null);
                  }}
                  className="rounded p-0.5 hover:bg-emerald-100"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between text-slate-600">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {couponDiscount > 0 && (
              <div className="flex justify-between text-emerald-600">
                <span>Coupon ({appliedCoupon?.code})</span>
                <span>-{formatINR(couponDiscount)}</span>
              </div>
            )}
            <div className="flex justify-between text-slate-600">
              <span className="flex items-center gap-1">
                <Truck className="h-3.5 w-3.5" /> Shipping
              </span>
              <span>{shippingFee === 0 ? 'FREE' : formatINR(shippingFee)}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200 pt-3 text-base font-extrabold text-slate-900">
              <span>Final Payable</span>
              <span>{formatINR(totalAmount)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="mt-6 w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:bg-slate-400"
          >
            {submitting ? 'Placing Order...' : 'Place Order'}
          </button>
        </div>
      </form>
    </div>
  );
}
