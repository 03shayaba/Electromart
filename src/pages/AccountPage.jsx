import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  Heart,
  Loader2,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Package,
  Phone,
  Plus,
  RefreshCw,
  Trash2,
  Truck,
  User,
  XCircle,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatINR, getCategoryFallback } from '../services/mockData';
import Breadcrumb from '../components/Breadcrumb';
import EmptyState from '../components/EmptyState';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_ONLY_RE = /^(?=.*\d)\+?[0-9\s\-()]+$/;

function formatShippingAddress(addr) {
  if (!addr) return '—';
  if (typeof addr === 'string') return addr;
  if (typeof addr === 'object') {
    const parts = [
      addr.fullName,
      addr.street || addr.line1,
      addr.city,
      addr.state,
      addr.postalCode || addr.pincode,
      addr.country,
    ].filter(Boolean);
    const base = parts.join(', ');
    return addr.phone ? `${base} (Phone: ${addr.phone})` : base || '—';
  }
  return String(addr);
}

function mapAuthError(res) {
  const status = res?.error?.status;
  const code = res?.error?.code;
  if (status === 401) return 'Invalid email or password.';
  if (status === 403) return 'You are not authorized to access this account.';
  if (status === 0 || code === 'BACKEND_UNAVAILABLE') return 'Unable to connect. Please try again.';
  if (status >= 500) return 'Something went wrong. Please try again.';
  return res?.message || 'Invalid email or password.';
}

export default function AccountPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const rawRedirect = searchParams.get('redirect') || location.state?.from || '';
  const redirectTo =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '';

  const {
    isApiMode,
    loading: storeLoading,
    apiError,
    clearApiError,
    customer,
    isLoggedIn,
    orders,
    wishlist,
    products = [],
    registerDemoCustomer,
    loginDemoCustomer,
    logoutDemoCustomer,
    updateCustomerProfile,
    addCustomerAddress,
    removeCustomerAddress,
    cancelOrder,
  } = useStore();

  const [authMode, setAuthMode] = useState('login'); // 'login' | 'register' | 'forgot'
  const [authForm, setAuthForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [showPassword, setShowPassword] = useState(false);
  const [authFieldErrors, setAuthFieldErrors] = useState({});
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [forgotSent, setForgotSent] = useState(false);

  const [tab, setTab] = useState('orders');
  const [trackingOrderId, setTrackingOrderId] = useState(null);
  const [name, setName] = useState(customer.name || '');
  const [email, setEmail] = useState(customer.email || '');
  const [phone, setPhone] = useState(customer.phone || '');

  useEffect(() => {
    setName(customer.name || '');
    setEmail(customer.email || '');
    setPhone(customer.phone || '');
  }, [customer.name, customer.email, customer.phone]);

  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    line1: '',
    city: '',
    state: '',
    pincode: '',
  });
  const [showAddrForm, setShowAddrForm] = useState(false);

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (authLoading) return;
    setAuthError('');

    const trimmedEmail = authForm.email.trim();
    const errs = {};

    if (authMode === 'forgot') {
      if (!trimmedEmail) errs.email = 'Email address is required.';
      else if (!EMAIL_RE.test(trimmedEmail)) errs.email = 'Please enter a valid email address.';
      setAuthFieldErrors(errs);
      if (Object.keys(errs).length > 0) return;
      setForgotSent(true);
      return;
    }

    if (authMode === 'register' && authForm.name.trim().length < 2) {
      errs.name = 'Please enter your full name.';
    }
    if (authMode === 'register' && !/^\d{10}$/.test(authForm.phone.trim())) {
      errs.phone = 'Please enter a valid 10-digit mobile number.';
    }
    if (!trimmedEmail) {
      errs.email = 'Email address is required.';
    } else if (authMode === 'login' && PHONE_ONLY_RE.test(trimmedEmail)) {
      errs.email = 'Mobile number is not allowed. Please enter your email address.';
    } else if (!EMAIL_RE.test(trimmedEmail)) {
      errs.email = 'Please enter a valid email address.';
    }
    if (!authForm.password || authForm.password.trim().length === 0) {
      errs.password = 'Password is required.';
    } else if (authMode === 'register' && authForm.password.length < 6) {
      errs.password = 'Password must be at least 6 characters.';
    }

    setAuthFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setAuthLoading(true);
    try {
      // Trim email only; NEVER trim or modify password value
      const res =
        authMode === 'register'
          ? await registerDemoCustomer({
              name: authForm.name.trim(),
              email: trimmedEmail,
              phone: authForm.phone.trim(),
              password: authForm.password,
            })
          : await loginDemoCustomer({
              email: trimmedEmail,
              password: authForm.password,
            });

      if (res?.ok === false) {
        setAuthError(mapAuthError(res));
      } else {
        if (authMode === 'register') setName(authForm.name.trim());
        setEmail(trimmedEmail);
        if (authMode === 'register') setPhone(authForm.phone.trim());
        setAuthForm((prev) => ({ ...prev, password: '' }));
        if (redirectTo) {
          navigate(redirectTo, { replace: true });
        }
      }
    } catch {
      setAuthError('Unable to connect. Please try again.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    clearApiError?.();
    await updateCustomerProfile({ name, email, phone });
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    clearApiError?.();
    const res = await addCustomerAddress({
      ...addrForm,
      fullName: name || customer.name,
      phone: phone || customer.phone,
      street: addrForm.line1,
      postalCode: addrForm.pincode,
      country: 'India',
    });
    if (res?.ok !== false) {
      setAddrForm({ label: 'Home', line1: '', city: '', state: '', pincode: '' });
      setShowAddrForm(false);
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6 sm:py-10 lg:py-14">
        <Breadcrumb items={[{ label: authMode === 'register' ? 'Create Account' : 'Sign In' }]} />

        <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm md:grid md:grid-cols-12">
          {/* Left Branding Panel */}
          <div className="hidden flex-col justify-between bg-brand-600 p-8 text-white md:col-span-5 md:flex">
            <div>
              <div className="inline-flex items-center rounded-xl bg-white px-3 py-1.5 shadow-sm">
                <img
                  src="/bhoomi-black(1).webp"
                  alt="BHOOMIMART"
                  className="h-9 w-auto object-contain"
                />
              </div>
              <h2 className="mt-8 text-2xl font-extrabold leading-tight">
                {authMode === 'register'
                  ? 'Welcome to BHOOMIMART'
                  : 'Good to see you again'}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-200">
                Access your orders, manage saved addresses, track deliveries, and save your favourite Electronics, Electrical, and Furniture items.
              </p>
            </div>
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4 text-xs text-slate-200 backdrop-blur-sm">
              Free shipping on orders above ₹5,000 · Use code <strong className="text-white">WELCOME10</strong> at checkout.
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="p-5 sm:p-10 md:col-span-7">
            {authMode === 'forgot' ? (
              <form onSubmit={handleAuthSubmit} className="space-y-4">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setForgotSent(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to Sign In
                </button>
                <h1 className="text-2xl font-extrabold text-slate-900">Forgot Password</h1>
                <p className="text-sm text-slate-500">
                  Enter your registered email address and we will send you a password reset link.
                </p>

                {authError && (
                  <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
                    {authError}
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-slate-700">Email Address *</label>
                  <div className="relative mt-1.5">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      required
                      value={authForm.email}
                      onChange={(e) => setAuthForm({ ...authForm, email: e.target.value })}
                      placeholder="name@example.com"
                      className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    />
                  </div>
                </div>

                {forgotSent ? (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-medium text-emerald-700">
                    If an account matches <strong>{authForm.email}</strong>, a password reset instruction has been queued.
                  </div>
                ) : (
                  <button
                    type="submit"
                    className="w-full rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
                  >
                    Send Reset Link
                  </button>
                )}
              </form>
            ) : (
              <>
                <h1 className="text-2xl font-extrabold text-slate-900">
                  {authMode === 'login' ? 'Welcome to BHOOMIMART' : 'Create Your Account'}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  {authMode === 'login'
                    ? 'Enter your email and password to continue.'
                    : 'Register to manage your orders, wishlist, and addresses.'}
                </p>

                {/* Switch Tabs */}
                <div className="mt-6 flex rounded-xl bg-slate-100 p-1 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => { setAuthMode('login'); setAuthError(''); }}
                    className={`flex-1 rounded-lg py-2 transition ${
                      authMode === 'login' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => { setAuthMode('register'); setAuthError(''); }}
                    className={`flex-1 rounded-lg py-2 transition ${
                      authMode === 'register' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    Register / Create Account
                  </button>
                </div>

                <form onSubmit={handleAuthSubmit} noValidate className="mt-5 space-y-4">
                  {authError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700"
                    >
                      {authError}
                    </div>
                  )}

                  {authMode === 'register' && (
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Full Name *</label>
                      <div className="relative mt-1.5">
                        <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          required
                          value={authForm.name}
                          onChange={(e) => setAuthForm({ ...authForm, name: e.target.value })}
                          placeholder="Enter your full name"
                          className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        />
                      </div>
                    </div>
                  )}

                  <div>
                    <label className="text-xs font-semibold text-slate-700">Email Address *</label>
                    <div className="relative mt-1.5">
                      <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="customer-email"
                        type="email"
                        autoComplete="email"
                        aria-invalid={Boolean(authFieldErrors.email)}
                        aria-describedby={authFieldErrors.email ? 'customer-email-err' : undefined}
                        value={authForm.email}
                        onChange={(e) => {
                          const nextEmail = e.target.value;
                          setAuthForm((prev) => ({ ...prev, email: nextEmail }));
                          if (authMode === 'login') {
                            const trimmed = nextEmail.trim();
                            if (trimmed && PHONE_ONLY_RE.test(trimmed)) {
                              setAuthFieldErrors((prev) => ({
                                ...prev,
                                email: 'Mobile number is not allowed. Please enter your email address.',
                              }));
                            } else if (authFieldErrors.email) {
                              setAuthFieldErrors((prev) => ({ ...prev, email: '' }));
                            }
                          } else if (authFieldErrors.email) {
                            setAuthFieldErrors((prev) => ({ ...prev, email: '' }));
                          }
                        }}
                        placeholder="you@example.com"
                        className={`w-full rounded-xl border py-2.5 pl-10 pr-3.5 text-sm focus:outline-none focus:ring-2 ${
                          authFieldErrors.email
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                            : 'border-slate-200 focus:border-brand-500 focus:ring-brand-500/20'
                        }`}
                      />
                    </div>
                    {authFieldErrors.email && (
                      <p id="customer-email-err" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                        {authFieldErrors.email}
                      </p>
                    )}
                  </div>

                  {authMode === 'register' && (
                    <div>
                      <label className="text-xs font-semibold text-slate-700">Phone Number *</label>
                      <div className="relative mt-1.5">
                        <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                          required
                          type="tel"
                          inputMode="numeric"
                          maxLength={10}
                          pattern="[0-9]{10}"
                          title="Please enter a valid 10-digit mobile number"
                          value={authForm.phone}
                          onChange={(e) => {
                            const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                            setAuthForm({ ...authForm, phone: digits });
                            if (authFieldErrors.phone) {
                              setAuthFieldErrors((prev) => ({ ...prev, phone: '' }));
                            }
                          }}
                          placeholder="9876543210"
                          className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3.5 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                        />
                      </div>
                      {authFieldErrors.phone && (
                        <p className="mt-1 text-xs font-medium text-rose-600">
                          {authFieldErrors.phone}
                        </p>
                      )}
                    </div>
                  )}

                  <div>
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-semibold text-slate-700">Password *</label>
                      {authMode === 'login' && (
                        <button
                          type="button"
                          onClick={() => {
                            setAuthMode('forgot');
                            setAuthError('');
                            setForgotSent(false);
                          }}
                          className="text-xs font-semibold text-brand-600 hover:underline"
                        >
                          Forgot Password?
                        </button>
                      )}
                    </div>
                    <div className="relative mt-1.5">
                      <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="customer-password"
                        type={showPassword ? 'text' : 'password'}
                        autoComplete={authMode === 'login' ? 'current-password' : 'new-password'}
                        aria-invalid={Boolean(authFieldErrors.password)}
                        aria-describedby={authFieldErrors.password ? 'customer-password-err' : undefined}
                        value={authForm.password}
                        onChange={(e) => {
                          setAuthForm({ ...authForm, password: e.target.value });
                          if (authFieldErrors.password) setAuthFieldErrors((prev) => ({ ...prev, password: '' }));
                        }}
                        placeholder="Enter your password"
                        className={`w-full rounded-xl border py-2.5 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 ${
                          authFieldErrors.password
                            ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-200'
                            : 'border-slate-200 focus:border-brand-500 focus:ring-brand-500/20'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {authFieldErrors.password && (
                      <p id="customer-password-err" role="alert" className="mt-1 text-xs font-medium text-rose-600">
                        {authFieldErrors.password}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={authLoading}
                    className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-brand-600 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-400"
                  >
                    {authLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                    {authMode === 'login'
                      ? authLoading
                        ? 'Signing In...'
                        : 'Sign In'
                      : 'Create Account'}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: 'My Account' }]} />

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5">
          <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-lg font-bold text-brand-700">
              {(customer.name || 'U').charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">{customer.name}</p>
              <p className="truncate text-xs text-slate-500">{customer.email}</p>
            </div>
          </div>

          <div className="mt-4 space-y-1">
            {[
              { id: 'orders', label: 'My Orders', icon: Package, badge: orders.length },
              { id: 'profile', label: 'Profile Settings', icon: User },
              { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                  tab === item.id ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <item.icon className="h-4 w-4" />
                  {item.label}
                </span>
                {typeof item.badge === 'number' && (
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                    {item.badge}
                  </span>
                )}
              </button>
            ))}

            <Link
              to="/wishlist"
              className="flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              <span className="flex items-center gap-2.5">
                <Heart className="h-4 w-4" />
                Wishlist
              </span>
              <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-600">
                {wishlist.length}
              </span>
            </Link>

            <button
              type="button"
              onClick={logoutDemoCustomer}
              className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Logout
            </button>
          </div>
        </aside>

        <div className="lg:col-span-3">
          {isApiMode && apiError && (
            <div
              role="alert"
              className="mb-4 flex items-start justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700"
            >
              <span>{apiError}</span>
              <button
                type="button"
                onClick={() => clearApiError?.()}
                className="shrink-0 font-bold text-rose-600 hover:text-rose-800"
              >
                Dismiss
              </button>
            </div>
          )}
          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900">Order History</h2>
              {orders.length === 0 ? (
                <EmptyState
                  icon={Package}
                  title="No orders placed yet"
                  description="Your completed orders will appear here."
                  actionLabel="Shop Products"
                  actionTo="/products"
                />
              ) : (
                orders.map((order, orderIdx) => {
                  const oid = order.id || order._id || `order-${orderIdx}`;
                  const orderDate =
                    order.date || (order.createdAt ? String(order.createdAt).slice(0, 10) : '');
                  const orderStatus = order.orderStatus || order.status || 'Pending';
                  const orderTotal = Number(order.total ?? order.totalAmount ?? 0);
                  const rawPaymentStatus = String(
                    order.paymentStatus || order.payment?.status || ''
                  ).trim();
                  const paymentStatus = rawPaymentStatus
                    ? rawPaymentStatus.charAt(0).toUpperCase() + rawPaymentStatus.slice(1)
                    : 'Pending';
                  const payLower = paymentStatus.toLowerCase();
                  const paymentBadgeClass = payLower.includes('paid') || payLower.includes('success') || payLower.includes('completed')
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : payLower.includes('fail') || payLower.includes('cancel')
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : payLower.includes('refund')
                    ? 'bg-blue-50 text-blue-700 border-blue-200'
                    : 'bg-slate-50 text-slate-600 border-slate-200';
                  const statusLower = String(orderStatus).toLowerCase();
                  const orderStatusBadge = statusLower.includes('deliver')
                    ? { pill: 'bg-emerald-50 text-emerald-700 border-emerald-200', dot: 'bg-emerald-500' }
                    : statusLower.includes('ship')
                    ? { pill: 'bg-indigo-50 text-indigo-700 border-indigo-200', dot: 'bg-indigo-500' }
                    : statusLower.includes('confirm') || statusLower.includes('process')
                    ? { pill: 'bg-blue-50 text-blue-700 border-blue-200', dot: 'bg-blue-500' }
                    : statusLower.includes('cancel') || statusLower.includes('fail')
                    ? { pill: 'bg-rose-50 text-rose-700 border-rose-200', dot: 'bg-rose-500' }
                    : { pill: 'bg-amber-50 text-amber-700 border-amber-200', dot: 'bg-amber-500' };
                  const paymentMethod =
                    order.paymentMethod || order.paymentMode || order.payment?.method || '';
                  return (
                    <div
                      key={oid}
                      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
                    >
                      {/* Clean Tinted Order Card Header */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/70 bg-slate-50/80 px-5 py-3.5">
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                              Order
                            </span>
                            <p className="truncate font-mono text-xs font-bold text-slate-900 sm:text-sm">
                              #{oid}
                            </p>
                          </div>
                          {orderDate && (
                            <p className="mt-0.5 text-xs text-slate-500">Placed on {orderDate}</p>
                          )}
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                          {(paymentMethod || !payLower.includes('pending')) && (
                            <span
                              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${paymentBadgeClass}`}
                            >
                              {payLower.includes('pending')
                                ? `Payment: ${String(paymentMethod).toUpperCase()}`
                                : `Payment: ${paymentStatus}${
                                    paymentMethod ? ` (${String(paymentMethod).toUpperCase()})` : ''
                                  }`}
                            </span>
                          )}
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-bold capitalize ${orderStatusBadge.pill}`}
                          >
                            <span className={`h-1.5 w-1.5 rounded-full ${orderStatusBadge.dot}`} />
                            {orderStatus}
                          </span>
                          <span className="ml-1 text-sm font-extrabold text-slate-900 sm:text-base">
                            {formatINR(orderTotal)}
                          </span>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="divide-y divide-slate-100 px-5">
                        {(order.items || []).map((item, itemIdx) => {
                          const itemId = item.productId || item.product?._id || item.product?.id || item.id || item._id;
                          const itemKey = `${oid}-${itemId || itemIdx}`;
                          const itemName = item.name || item.product?.name || 'Product';
                          const itemQty = Number(item.quantity ?? item.qty ?? 1);
                          const itemPrice = Number(item.price ?? item.product?.price ?? 0);
                          const matchedProduct = products.find(
                            (p) =>
                              (itemId && String(p.id) === String(itemId)) ||
                              (itemName &&
                                String(p.name || '').trim().toLowerCase() ===
                                  String(itemName).trim().toLowerCase())
                          );
                          const rawImg =
                            (typeof item.image === 'string' ? item.image : item.image?.url) ||
                            item.product?.images?.[0]?.url ||
                            item.product?.images?.[0] ||
                            matchedProduct?.image ||
                            matchedProduct?.images?.[0];
                          const imgSrc =
                            (typeof rawImg === 'string' ? rawImg : '') ||
                            getCategoryFallback(item.category || matchedProduct?.category);
                          return (
                            <div key={itemKey} className="flex items-center gap-3.5 py-4">
                              <img
                                src={imgSrc}
                                alt={itemName}
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src = getCategoryFallback(
                                    item.category || matchedProduct?.category
                                  );
                                }}
                                className="h-14 w-16 shrink-0 rounded-xl border border-slate-200/80 bg-slate-50 object-cover sm:h-16 sm:w-16"
                              />
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm font-semibold text-slate-900">
                                  {itemName}
                                </p>
                                <p className="mt-0.5 text-xs text-slate-500">
                                  Qty {itemQty} × {formatINR(itemPrice)}
                                </p>
                              </div>
                              <p className="shrink-0 text-sm font-bold text-slate-900">
                                {formatINR(itemPrice * itemQty)}
                              </p>
                            </div>
                          );
                        })}
                      </div>

                      {/* Footer: Shipping Address + Action Pills */}
                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/40 px-5 py-3.5">
                        <p className="flex min-w-0 items-start gap-1.5 text-xs text-slate-500">
                          <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                          <span className="truncate">
                            Ship to: {formatShippingAddress(order.shippingAddress)}
                          </span>
                        </p>
                        <div className="flex shrink-0 items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              setTrackingOrderId((prev) => (prev === oid ? null : oid))
                            }
                            className="inline-flex items-center gap-1.5 rounded-full border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50"
                          >
                            <Truck className="h-3.5 w-3.5 text-brand-600" />
                            {trackingOrderId === oid ? 'Hide Tracking' : 'Track Order'}
                          </button>
                          {['pending', 'confirmed', 'processing'].includes(String(orderStatus).toLowerCase()) && (
                            <button
                              type="button"
                              disabled={storeLoading}
                              onClick={() => cancelOrder(oid)}
                              className="rounded-full border border-rose-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-rose-600 shadow-sm transition hover:bg-rose-50 disabled:opacity-50"
                            >
                              Cancel Order
                            </button>
                          )}
                        </div>
                      </div>

                      {/* Expandable Order Tracking Timeline */}
                      {trackingOrderId === oid && (() => {
                        const statusKey = String(orderStatus).toLowerCase();
                        const isCancelled = statusKey === 'cancelled' || statusKey === 'canceled';
                        const steps = [
                          { key: 'pending', label: 'Order Placed', icon: Clock },
                          { key: 'confirmed', label: 'Confirmed', icon: Package },
                          { key: 'shipped', label: 'Shipped', icon: Truck },
                          { key: 'delivered', label: 'Delivered', icon: CheckCircle2 },
                        ];
                        const statusIndexMap = {
                          pending: 0,
                          confirmed: 1,
                          processing: 1,
                          packed: 1,
                          shipped: 2,
                          'out for delivery': 2,
                          delivered: 3,
                        };
                        const currentIdx = statusIndexMap[statusKey] ?? 0;

                        if (isCancelled) {
                          return (
                            <div className="border-t border-slate-100 bg-white px-5 py-4">
                              <div className="flex items-center gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                                <XCircle className="h-5 w-5 shrink-0 text-rose-600" />
                                <div>
                                  <p className="font-bold">Order Cancelled</p>
                                  <p className="text-xs text-rose-600">
                                    This order has been cancelled and will not be shipped.
                                  </p>
                                </div>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div className="border-t border-slate-100 bg-white px-5 py-4">
                            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                              Order Progress
                            </p>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                              {steps.map((step, sIdx) => {
                                const isDeliveredFinal = statusKey === 'delivered';
                                const isCompleted = isDeliveredFinal
                                  ? sIdx <= currentIdx
                                  : sIdx < currentIdx;
                                const isCurrent = !isDeliveredFinal && sIdx === currentIdx;
                                const StepIcon = step.icon;
                                return (
                                  <div
                                    key={step.key}
                                    className={`flex flex-col items-center rounded-xl border px-3 py-4 text-center transition ${
                                      isCompleted
                                        ? 'border-emerald-200 bg-emerald-50/60'
                                        : isCurrent
                                        ? 'border-slate-900 bg-white shadow-sm'
                                        : 'border-slate-200 bg-white'
                                    }`}
                                  >
                                    <div
                                      className={`flex h-9 w-9 items-center justify-center rounded-full ${
                                        isCompleted
                                          ? 'bg-emerald-600 text-white'
                                          : isCurrent
                                          ? 'bg-slate-900 text-white'
                                          : 'bg-slate-100 text-slate-400'
                                      }`}
                                    >
                                      <StepIcon className="h-4 w-4" />
                                    </div>
                                    <p
                                      className={`mt-2.5 text-xs font-bold ${
                                        isCompleted || isCurrent
                                          ? 'text-slate-900'
                                          : 'text-slate-400'
                                      }`}
                                    >
                                      {step.label}
                                    </p>
                                    <span
                                      className={`mt-0.5 text-[11px] font-medium ${
                                        isCompleted
                                          ? 'text-slate-600'
                                          : isCurrent
                                          ? 'text-slate-600'
                                          : 'text-slate-400'
                                      }`}
                                    >
                                      {isCompleted
                                        ? 'Completed'
                                        : isCurrent
                                        ? 'Current'
                                        : 'Pending'}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'profile' && (
            <div className="rounded-2xl border border-slate-200 bg-white p-6">
              <h2 className="text-xl font-bold text-slate-900">Profile Settings</h2>
              <p className="mt-1 text-xs text-slate-500">
                Keep your contact details up to date for faster checkout.
              </p>
              <form onSubmit={handleSaveProfile} className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold text-slate-600">Full Name</label>
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-600">Phone</label>
                  <input
                    type="tel"
                    inputMode="numeric"
                    maxLength={10}
                    pattern="[0-9]{10}"
                    title="Please enter a valid 10-digit mobile number"
                    placeholder="9876543210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}

          {tab === 'addresses' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">Saved Addresses</h2>
                  <p className="mt-0.5 text-xs text-slate-500">
                    Manage your delivery addresses for faster checkout.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddrForm((v) => !v)}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-slate-800"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Address
                </button>
              </div>

              {showAddrForm && (
                <form
                  onSubmit={handleAddAddress}
                  className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 sm:grid-cols-2"
                >
                  <input
                    required
                    placeholder="Label (Home / Office)"
                    value={addrForm.label}
                    onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="PIN Code"
                    value={addrForm.pincode}
                    onChange={(e) => setAddrForm({ ...addrForm, pincode: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="Street Address"
                    value={addrForm.line1}
                    onChange={(e) => setAddrForm({ ...addrForm, line1: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm sm:col-span-2"
                  />
                  <input
                    required
                    placeholder="City"
                    value={addrForm.city}
                    onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <input
                    required
                    placeholder="State"
                    value={addrForm.state}
                    onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })}
                    className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  />
                  <div className="flex justify-end gap-2 sm:col-span-2">
                    <button
                      type="button"
                      onClick={() => setShowAddrForm(false)}
                      className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-medium text-slate-600"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="rounded-xl bg-brand-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-brand-700"
                    >
                      Save Address
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {(customer.addresses || []).map((addr, idx) => {
                  const addrId = addr.id || addr._id || `addr-${idx}`;
                  const addrTitle = addr.label || `Delivery Address ${idx + 1}`;
                  const street = addr.line1 || addr.street || '';
                  const cityStatePin = [
                    addr.city,
                    addr.state ? `${addr.state} - ${addr.pincode || addr.postalCode || ''}` : addr.pincode || addr.postalCode,
                  ]
                    .filter(Boolean)
                    .join(', ');
                  return (
                    <div
                      key={addrId}
                      className={`flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-sm transition hover:shadow-md ${
                        addr.isDefault ? 'border-emerald-200' : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <div
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                              addr.isDefault
                                ? 'bg-emerald-50 text-emerald-600'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <MapPin className="h-4 w-4" />
                          </div>
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            <span className="truncate text-sm font-bold text-slate-900">
                              {addrTitle}
                            </span>
                            {addr.isDefault && (
                              <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                                Default
                              </span>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          title="Delete address"
                          aria-label="Delete address"
                          onClick={() => removeCustomerAddress(addrId)}
                          className="shrink-0 rounded-lg border border-slate-200 p-1.5 text-slate-400 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="mt-3.5 space-y-0.5 pl-[46px] text-sm leading-relaxed text-slate-600">
                        {street && <p>{street}</p>}
                        {cityStatePin && <p>{cityStatePin}</p>}
                        {(addr.phone || customer.phone) && (
                          <p className="pt-1 text-xs font-medium text-slate-500">
                            Phone: {addr.phone || customer.phone}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}

                {!showAddrForm && (
                  <button
                    type="button"
                    onClick={() => setShowAddrForm(true)}
                    className="flex min-h-[132px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50/60 p-5 text-center transition hover:border-slate-300 hover:bg-slate-50"
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-sm">
                      <Plus className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-semibold text-slate-700">
                      Add New Address
                    </span>
                    <span className="text-xs text-slate-400">
                      Save a home or office delivery location
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
