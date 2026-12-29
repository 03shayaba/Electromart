import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  addressesApi,
  cartApi,
  categoriesApi,
  couponsApi,
  customerAuthApi,
  normalizeCategory,
  normalizeProduct,
  ordersApi,
  paymentsApi,
  productsApi,
  reviewsApi,
  wishlistApi,
} from '../services/api';
import { customerTokens } from '../services/apiClient';

const StoreContext = createContext(null);

function normalizeCartItems(data) {
  const rawItems = Array.isArray(data?.items) ? data.items : Array.isArray(data) ? data : [];
  return rawItems
    .map((entry) => {
      const p = entry.product && typeof entry.product === 'object' ? normalizeProduct(entry.product) : null;
      if (p) {
        return {
          id: p.id,
          sku: p.sku,
          name: p.name,
          brand: p.brand,
          category: p.category,
          categoryLabel: p.categoryLabel,
          subcategory: p.subcategory,
          price: p.price,
          mrp: p.mrp,
          image: p.image,
          stock: p.stock,
          quantity: Number(entry.quantity || 1),
        };
      }
      return {
        id: entry.productId || entry.product || entry.id,
        name: entry.name || 'Product',
        price: Number(entry.price || 0),
        mrp: Number(entry.mrp || entry.price || 0),
        image: entry.image || '',
        stock: Number(entry.stock ?? 99),
        quantity: Number(entry.quantity || 1),
      };
    })
    .filter((i) => i.id);
}

export function StoreProvider({ children }) {
  const isApiMode = true;

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [orders, setOrders] = useState([]);
  const [customer, setCustomer] = useState({ name: '', email: '', phone: '', addresses: [] });
  const [isLoggedIn, setIsLoggedIn] = useState(() => Boolean(customerTokens.getAccess()));
  const [recentlyViewed, setRecentlyViewed] = useState([]);
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  const [toast, setToast] = useState(null);
  const orderSubmittingRef = useRef(false);

  const clearApiError = useCallback(() => setApiError(null), []);

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    setTimeout(() => {
      setToast((prev) => (prev && prev.message === message ? null : prev));
    }, 3000);
  }, []);

  const handleApiFailure = useCallback(
    (err, fallbackMsg = 'Request failed') => {
      const msg = err?.message || fallbackMsg;
      setApiError(msg);
      showToast(msg, 'error');
      return { ok: false, message: msg, error: err };
    },
    [showToast]
  );

  // Load public catalog directly from backend API (no localStorage or mock fallback)
  const refreshCatalog = useCallback(async () => {
    setCatalogLoading(true);
    setCatalogError(null);
    try {
      const [catRes, prodRes] = await Promise.all([
        categoriesApi.list({ isActive: true }),
        productsApi.list({ page: 1, limit: 100 }),
      ]);
      setCategories(
        Array.isArray(catRes?.data) ? catRes.data.map(normalizeCategory).filter(Boolean) : []
      );
      setProducts(
        Array.isArray(prodRes?.data) ? prodRes.data.map(normalizeProduct).filter(Boolean) : []
      );
    } catch (err) {
      setCatalogError(err?.message || 'Could not load catalogue from backend.');
      setCategories([]);
      setProducts([]);
    } finally {
      setCatalogLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  // Sync authenticated customer resources directly from backend API
  const syncCustomerData = useCallback(async () => {
    if (!customerTokens.getAccess()) return;
    setLoading(true);
    setApiError(null);
    try {
      const [profileRes, cartRes, wishRes, addrRes, ordersRes] = await Promise.all([
        customerAuthApi.getProfile(),
        cartApi.get(),
        wishlistApi.get(),
        addressesApi.list(),
        ordersApi.listMine(),
      ]);

      const profile = profileRes?.data || {};
      const addresses = Array.isArray(addrRes?.data) ? addrRes.data : [];
      setCustomer((prev) => ({
        id: profile.id || profile._id || prev.id,
        name: profile.name || prev.name || '',
        email: profile.email || prev.email || '',
        role: profile.role || prev.role || 'customer',
        phone: profile.phone || profile.phoneNumber || profile.mobile || prev.phone || '',
        addresses,
      }));
      setCart(normalizeCartItems(cartRes?.data));
      const wishRaw = Array.isArray(wishRes?.data?.products)
        ? wishRes.data.products
        : Array.isArray(wishRes?.data)
        ? wishRes.data
        : [];
      setWishlist(wishRaw.map(normalizeProduct).filter(Boolean));
      setOrders(Array.isArray(ordersRes?.data) ? ordersRes.data : []);
      setIsLoggedIn(true);
    } catch (err) {
      handleApiFailure(err, 'Could not load account data from backend.');
    } finally {
      setLoading(false);
    }
  }, [handleApiFailure]);

  useEffect(() => {
    if (customerTokens.getAccess()) {
      syncCustomerData();
    }
  }, [syncCustomerData]);

  const addRecentlyViewed = useCallback((product) => {
    if (!product?.id) return;
    setRecentlyViewed((prev) => {
      const next = [product.id, ...prev.filter((id) => id !== product.id)];
      return next.slice(0, 8);
    });
  }, []);

  // ================= CART =================
  const addToCart = async (product, quantity = 1) => {
    const maxStock = Number(product.stock ?? 0);
    if (maxStock <= 0) {
      showToast(`"${product.name}" is currently out of stock`, 'info');
      return { ok: false, message: 'Out of stock' };
    }
    const safeQty = Math.max(1, Math.min(Number(quantity) || 1, maxStock));

    if (!isLoggedIn) {
      setCart((prev) => {
        const existing = prev.find((item) => item.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.id === product.id
              ? { ...item, quantity: Math.min(item.quantity + safeQty, maxStock), stock: maxStock }
              : item
          );
        }
        return [
          ...prev,
          {
            id: product.id,
            sku: product.sku,
            name: product.name,
            brand: product.brand,
            category: product.category,
            categoryLabel: product.categoryLabel,
            subcategory: product.subcategory,
            price: product.price,
            mrp: product.mrp,
            image: product.image,
            stock: maxStock,
            quantity: safeQty,
          },
        ];
      });
      showToast(`Added "${product.name}" to cart`);
      return { ok: true };
    }
    setLoading(true);
    try {
      const res = await cartApi.add({ productId: product.id, quantity: safeQty });
      setCart(normalizeCartItems(res?.data));
      showToast(`Added "${product.name}" to cart`);
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Failed to add item to cart');
    } finally {
      setLoading(false);
    }
  };

  const updateCartQuantity = async (productId, quantity) => {
    if (quantity <= 0) return removeFromCart(productId);

    if (!isLoggedIn) {
      setCart((prev) =>
        prev.map((item) =>
          item.id === productId
            ? { ...item, quantity: Math.max(1, Math.min(quantity, item.stock || 99)) }
            : item
        )
      );
      return { ok: true };
    }

    setLoading(true);
    try {
      const res = await cartApi.updateQuantity(productId, quantity);
      setCart(normalizeCartItems(res?.data));
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Failed to update quantity');
    } finally {
      setLoading(false);
    }
  };

  const removeFromCart = async (productId) => {
    if (!isLoggedIn) {
      setCart((prev) => prev.filter((item) => item.id !== productId));
      showToast('Removed item from cart', 'info');
      return { ok: true };
    }

    setLoading(true);
    try {
      const res = await cartApi.remove(productId);
      setCart(normalizeCartItems(res?.data));
      showToast('Removed item from cart', 'info');
      return { ok: true };
    } catch (err) {
      return handleApiFailure(err, 'Failed to remove item from cart');
    } finally {
      setLoading(false);
    }
  };

  const moveToWishlist = async (item) => {
    const wishRes = await toggleWishlist(item);
    if (wishRes?.ok) await removeFromCart(item.id);
    return wishRes;
  };

  const clearCart = async () => {
    if (!isLoggedIn) {
      setCart([]);
      setAppliedCoupon(null);
      return { ok: true };
    }

    setLoading(true);
    try {
      await cartApi.clear();
      setCart([]);
      setAppliedCoupon(null);
      return { ok: true };
    } catch (err) {
      return handleApiFailure(err, 'Failed to clear cart');
    } finally {
      setLoading(false);
    }
  };

  const startBuyNow = (product, quantity = 1) => {
    const maxStock = Number(product.stock ?? 0);
    if (maxStock <= 0) {
      showToast(`"${product.name}" is out of stock`, 'info');
      return false;
    }
    const safeQty = Math.max(1, Math.min(Number(quantity) || 1, maxStock));
    setBuyNowItem({
      id: product.id,
      sku: product.sku,
      name: product.name,
      brand: product.brand,
      category: product.category,
      categoryLabel: product.categoryLabel,
      subcategory: product.subcategory,
      price: product.price,
      mrp: product.mrp,
      image: product.image,
      stock: maxStock,
      quantity: safeQty,
    });
    return true;
  };

  const clearBuyNow = () => setBuyNowItem(null);

  // ================= WISHLIST =================
  const toggleWishlist = async (product) => {
    const exists = wishlist.some((item) => item.id === product.id);

    if (!isLoggedIn) {
      if (exists) {
        setWishlist((prev) => prev.filter((item) => item.id !== product.id));
        showToast('Removed from wishlist', 'info');
      } else {
        setWishlist((prev) => [...prev, product]);
        showToast(`Saved "${product.name}" to wishlist`);
      }
      return { ok: true };
    }
    setLoading(true);
    try {
      if (exists) {
        await wishlistApi.remove(product.id);
        setWishlist((prev) => prev.filter((item) => item.id !== product.id));
        showToast('Removed from wishlist', 'info');
      } else {
        await wishlistApi.add(product.id);
        setWishlist((prev) => [...prev, product]);
        showToast(`Saved "${product.name}" to wishlist`);
      }
      return { ok: true };
    } catch (err) {
      return handleApiFailure(err, 'Wishlist update failed');
    } finally {
      setLoading(false);
    }
  };

  const clearWishlist = async () => {
    if (wishlist.length === 0) return { ok: true };
    if (!isLoggedIn) {
      setWishlist([]);
      showToast('Wishlist cleared', 'info');
      return { ok: true };
    }
    setLoading(true);
    try {
      const results = await Promise.allSettled(
        wishlist.map((item) => wishlistApi.remove(item.id))
      );
      const failedIds = new Set(
        wishlist
          .filter((_, idx) => results[idx].status === 'rejected')
          .map((item) => item.id)
      );
      if (failedIds.size === 0) {
        setWishlist([]);
        showToast('Wishlist cleared', 'info');
        return { ok: true };
      }
      setWishlist((prev) => prev.filter((item) => failedIds.has(item.id)));
      showToast('Some wishlist items could not be removed.', 'error');
      return { ok: false };
    } finally {
      setLoading(false);
    }
  };

  const isInWishlist = (productId) => wishlist.some((item) => item.id === productId);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const mrpTotal = cart.reduce((sum, item) => sum + (item.mrp || item.price) * item.quantity, 0);
  const productSavings = Math.max(0, mrpTotal - subtotal);

  // ================= COUPONS =================
  const applyCoupon = async (rawCode, baseSubtotal = subtotal) => {
    const code = rawCode.trim().toUpperCase();
    if (!code) {
      return { ok: false, message: 'Please enter a coupon code.' };
    }

    setLoading(true);
    try {
      const res = await couponsApi.apply({ code, orderAmount: baseSubtotal });
      const d = res?.data || res || {};
      const discountType = String(d.discountType || 'fixed').toLowerCase();
      const discountValue = Number(d.discountValue ?? d.value ?? d.discountPercent ?? 0);
      const rawDiscountAmount = Number(
        d.discountAmount ?? d.discount ?? d.savings ?? NaN
      );
      const computedDiscount = Number.isFinite(rawDiscountAmount) && rawDiscountAmount > 0
        ? rawDiscountAmount
        : discountType === 'percentage'
        ? Math.round((baseSubtotal * discountValue) / 100)
        : discountValue;

      setAppliedCoupon({
        code: String(d.code || code).toUpperCase(),
        discountAmount: computedDiscount,
        discountPercent: discountType === 'percentage' ? discountValue : 0,
        discountValue,
        discountType,
        maxDiscount: d.maxDiscount ? Number(d.maxDiscount) : null,
      });
      showToast(`Coupon ${code} applied (−₹${computedDiscount.toLocaleString('en-IN')})`);
      return { ok: true, message: res?.message || `${code} applied`, data: d };
    } catch (err) {
      return handleApiFailure(err, 'Coupon could not be applied');
    } finally {
      setLoading(false);
    }
  };

  const removeCoupon = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed', 'info');
  };

  const couponDiscount = (() => {
    if (!appliedCoupon || subtotal <= 0) return 0;
    const rawAmt = Number(appliedCoupon.discountAmount);
    if (Number.isFinite(rawAmt) && rawAmt > 0) {
      return Math.min(subtotal, Math.round(rawAmt));
    }
    if (appliedCoupon.discountType === 'percentage') {
      const pct = Number(appliedCoupon.discountPercent || appliedCoupon.discountValue || 0);
      const calc = Math.round((subtotal * pct) / 100);
      return Math.min(
        subtotal,
        appliedCoupon.maxDiscount ? Math.min(calc, appliedCoupon.maxDiscount) : calc
      );
    }
    return Math.min(subtotal, Number(appliedCoupon.discountValue || 0));
  })();
  const shippingFee = subtotal === 0 || subtotal >= 5000 ? 0 : 299;
  const totalAmount = Math.max(0, subtotal - couponDiscount + shippingFee);

  // ================= CHECKOUT & ORDERS =================
  const previewCheckout = async (addressId) => {
    try {
      const res = await ordersApi.checkoutPreview({ addressId });
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Checkout preview failed');
    }
  };

  const placeDemoOrder = async ({
    address,
    addressId,
    paymentMethod,
  }) => {
    if (!isLoggedIn || !customerTokens.getAccess()) {
      const msg = 'Please sign in to place your order.';
      setApiError(msg);
      showToast(msg, 'error');
      return null;
    }

    if (orderSubmittingRef.current) {
      showToast('Order submission is already in progress.', 'info');
      return null;
    }
    orderSubmittingRef.current = true;

    try {
      setLoading(true);
      const backendMethod = String(paymentMethod || '').toUpperCase().includes('RAZORPAY')
        ? 'RAZORPAY'
        : 'COD';
      const orderRes = await ordersApi.create({
        addressId: addressId || address?.id,
        paymentMethod: backendMethod,
      });
      const created = orderRes?.data;
      if (!created || (!created.id && !created._id)) {
        throw new Error('Backend did not return a valid created order.');
      }
      if (backendMethod === 'COD') {
        await paymentsApi.confirmCod(created.id || created._id);
      }
      setOrders((prev) => [created, ...prev]);
      setCart([]);
      setBuyNowItem(null);
      setAppliedCoupon(null);
      showToast(`Order ${created.id || created._id} placed successfully`);
      return created;
    } catch (err) {
      handleApiFailure(err, 'Order placement failed');
      return null;
    } finally {
      setLoading(false);
      orderSubmittingRef.current = false;
    }
  };

  const cancelOrder = async (orderId) => {
    setLoading(true);
    try {
      const res = await ordersApi.cancel(orderId);
      setOrders((prev) =>
        prev.map((o) => ((o.id || o._id) === orderId ? res?.data || { ...o, status: 'cancelled' } : o))
      );
      showToast('Order cancelled', 'info');
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Failed to cancel order');
    } finally {
      setLoading(false);
    }
  };

  // ================= AUTH =================
  // Sync any guest in-memory cart & wishlist items to the backend after login/register
  const syncGuestItemsToServer = useCallback(async (guestCart, guestWishlist) => {
    const tasks = [];
    if (Array.isArray(guestCart) && guestCart.length > 0) {
      guestCart.forEach((item) => {
        if (item?.id) {
          tasks.push(
            cartApi.add({
              productId: item.id,
              quantity: Math.max(1, Number(item.quantity) || 1),
            })
          );
        }
      });
    }
    if (Array.isArray(guestWishlist) && guestWishlist.length > 0) {
      guestWishlist.forEach((item) => {
        if (item?.id) {
          tasks.push(wishlistApi.add(item.id));
        }
      });
    }
    if (tasks.length > 0) {
      await Promise.allSettled(tasks);
    }
  }, []);

  const registerDemoCustomer = async ({ name, email, phone, password }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const cleanName = String(name || '').trim();
    const cleanPhone = String(phone || '').trim();
    const guestCartSnapshot = [...cart];
    const guestWishlistSnapshot = [...wishlist];

    setLoading(true);
    try {
      const res = await customerAuthApi.register({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        password,
      });
      if (!res?.accessToken) {
        const msg = 'Registration failed: backend did not return a valid access token.';
        setApiError(msg);
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
      setCustomer({
        ...(res?.data || {}),
        phone: res?.data?.phone || cleanPhone,
        addresses: [],
      });
      setIsLoggedIn(true);
      await syncGuestItemsToServer(guestCartSnapshot, guestWishlistSnapshot);
      await syncCustomerData();
      showToast(`Account created for ${cleanName}`);
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const loginDemoCustomer = async ({ email, password }) => {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const guestCartSnapshot = [...cart];
    const guestWishlistSnapshot = [...wishlist];

    setLoading(true);
    try {
      const res = await customerAuthApi.login({ email: cleanEmail, password });
      if (!res?.accessToken) {
        const msg = 'Login failed: backend did not return a valid access token.';
        setApiError(msg);
        showToast(msg, 'error');
        return { ok: false, message: msg };
      }
      setCustomer((prev) => ({ ...prev, ...(res?.data || {}) }));
      setIsLoggedIn(true);
      await syncGuestItemsToServer(guestCartSnapshot, guestWishlistSnapshot);
      await syncCustomerData();
      showToast('Signed in successfully');
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const logoutDemoCustomer = async () => {
    setLoading(true);
    try {
      await customerAuthApi.logout();
    } catch {
      // Still clear local auth session on logout
    } finally {
      setLoading(false);
    }
    setCart([]);
    setWishlist([]);
    setOrders([]);
    setBuyNowItem(null);
    setAppliedCoupon(null);
    setCustomer({ name: '', email: '', phone: '', addresses: [] });
    setIsLoggedIn(false);
    showToast('Signed out successfully', 'info');
  };

  const updateCustomerProfile = async (updates) => {
    setLoading(true);
    try {
      const res = await customerAuthApi.updateProfile({
        name: updates.name,
        email: updates.email,
        phone: updates.phone,
      });
      setCustomer((prev) => ({ ...prev, ...(res?.data || updates) }));
      showToast('Profile updated');
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Profile update failed');
    } finally {
      setLoading(false);
    }
  };

  const changeCustomerPassword = async ({ currentPassword, newPassword }) => {
    setLoading(true);
    try {
      const res = await customerAuthApi.changePassword({ currentPassword, newPassword });
      showToast('Password updated successfully');
      return { ok: true, message: res?.message };
    } catch (err) {
      return handleApiFailure(err, 'Password change failed');
    } finally {
      setLoading(false);
    }
  };

  // ================= ADDRESSES =================
  const addCustomerAddress = async (addr) => {
    setLoading(true);
    try {
      const payload = {
        fullName: (addr.fullName || customer.name || '').trim(),
        phone: (addr.phone || customer.phone || '').trim(),
        street: (addr.street || addr.line1 || '').trim(),
        city: (addr.city || '').trim(),
        state: (addr.state || '').trim(),
        postalCode: (addr.postalCode || addr.pincode || '').trim(),
        country: (addr.country || 'India').trim(),
        isDefault: Boolean(
          addr.isDefault !== undefined ? addr.isDefault : (customer.addresses || []).length === 0
        ),
      };
      const res = await addressesApi.add(payload);
      const created = res?.data;
      const normalized = {
        ...created,
        id: created?.id || created?._id,
        label: addr.label || (created?.isDefault ? 'Default' : 'Saved'),
        line1: created?.street || payload.street,
        pincode: created?.postalCode || payload.postalCode,
      };
      setCustomer((prev) => ({
        ...prev,
        addresses: [...(prev.addresses || []), normalized],
      }));
      showToast('Address saved');
      return { ok: true, data: normalized };
    } catch (err) {
      return handleApiFailure(err, 'Failed to save address');
    } finally {
      setLoading(false);
    }
  };

  const updateCustomerAddress = async (id, updates) => {
    setLoading(true);
    try {
      const res = await addressesApi.update(id, updates);
      setCustomer((prev) => ({
        ...prev,
        addresses: (prev.addresses || []).map((a) =>
          (a.id || a._id) === id ? res?.data || { ...a, ...updates } : a
        ),
      }));
      showToast('Address updated');
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Failed to update address');
    } finally {
      setLoading(false);
    }
  };

  const removeCustomerAddress = async (id) => {
    setLoading(true);
    try {
      await addressesApi.remove(id);
      setCustomer((prev) => ({
        ...prev,
        addresses: (prev.addresses || []).filter((a) => (a.id || a._id) !== id),
      }));
      showToast('Address removed', 'info');
      return { ok: true };
    } catch (err) {
      return handleApiFailure(err, 'Failed to remove address');
    } finally {
      setLoading(false);
    }
  };

  // ================= REVIEWS =================
  const loadProductReviews = useCallback(
    async (productId) => {
      try {
        const res = await reviewsApi.listByProduct(productId);
        return { ok: true, data: Array.isArray(res?.data) ? res.data : [] };
      } catch (err) {
        return handleApiFailure(err, 'Could not load reviews');
      }
    },
    [handleApiFailure]
  );

  const submitProductReview = async (productId, { rating, comment }) => {
    try {
      const res = await reviewsApi.add(productId, { rating, comment });
      showToast('Review submitted');
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Could not submit review');
    }
  };

  const updateProductReview = async (reviewId, payload) => {
    try {
      const res = await reviewsApi.update(reviewId, payload);
      showToast('Review updated');
      return { ok: true, data: res?.data };
    } catch (err) {
      return handleApiFailure(err, 'Could not update review');
    }
  };

  const deleteProductReview = async (reviewId) => {
    try {
      await reviewsApi.remove(reviewId);
      showToast('Review deleted', 'info');
      return { ok: true };
    } catch (err) {
      return handleApiFailure(err, 'Could not delete review');
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <StoreContext.Provider
      value={{
        isApiMode,
        loading,
        apiError,
        clearApiError,
        products,
        categories,
        catalogSource: 'live',
        catalogLoading,
        catalogError,
        refreshCatalog,
        syncCustomerData,
        cart,
        cartCount,
        wishlist,
        orders,
        customer,
        isLoggedIn,
        recentlyViewed,
        buyNowItem,
        appliedCoupon,
        toast,
        subtotal,
        mrpTotal,
        productSavings,
        couponDiscount,
        shippingFee,
        totalAmount,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        moveToWishlist,
        clearCart,
        startBuyNow,
        clearBuyNow,
        addRecentlyViewed,
        toggleWishlist,
        clearWishlist,
        isInWishlist,
        applyCoupon,
        removeCoupon,
        previewCheckout,
        placeDemoOrder,
        cancelOrder,
        registerDemoCustomer,
        loginDemoCustomer,
        logoutDemoCustomer,
        updateCustomerProfile,
        changeCustomerPassword,
        addCustomerAddress,
        updateCustomerAddress,
        removeCustomerAddress,
        loadProductReviews,
        submitProductReview,
        updateProductReview,
        deleteProductReview,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
