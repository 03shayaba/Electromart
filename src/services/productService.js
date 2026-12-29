import { categoriesApi, normalizeCategory, normalizeProduct, productsApi } from './api';
import { HERO_BANNERS } from './mockData';

/**
 * Product & Catalog Service
 * Fetches categories and products directly from the backend API (no mock fallback).
 */
export const productService = {
  getCategories() {
    return categoriesApi
      .list({ isActive: true })
      .then((res) => (Array.isArray(res?.data) ? res.data.map(normalizeCategory) : []));
  },

  getBanners() {
    // Note: No /banners endpoint exists in FRONTEND_API_DOCUMENTATION.md (58 endpoints).
    return HERO_BANNERS;
  },

  getProducts(query) {
    return productsApi
      .list(query)
      .then((res) => (Array.isArray(res?.data) ? res.data.map(normalizeProduct) : []));
  },

  getProductById(id) {
    return productsApi
      .getById(id)
      .then((res) => (res?.data ? normalizeProduct(res.data) : null));
  },

  getRelatedProducts(product, limit = 4) {
    return productsApi
      .list({ category: product?.categoryId || product?.category, page: 1, limit: limit + 1 })
      .then((res) =>
        (Array.isArray(res?.data) ? res.data.map(normalizeProduct) : [])
          .filter((p) => p && p.id !== product?.id)
          .slice(0, limit)
      );
  },
};
