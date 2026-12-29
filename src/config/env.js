/**
 * Backend API Configuration
 * Source of truth: FRONTEND_API_DOCUMENTATION.md & postman_collection.json
 * Storefront fetches data directly from the backend API (no localStorage or mock fallback).
 */
export const env = {
  appName: import.meta.env.VITE_APP_NAME || 'BHOOMIMART',
  apiBaseUrl: (
    import.meta.env.VITE_API_BASE_URL ||
    'https://electronic-ecommerce-backend-45xt.onrender.com/api/v1'
  ).replace(/\/+$/, ''),
  useMockData: false,
  assetBaseUrl: import.meta.env.VITE_ASSET_BASE_URL || '/assets',
};
