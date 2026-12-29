import React from 'react';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * Shared Button Sizing Design System for ElectroMart Storefront:
 * - size="sm": h-10 (40px), text-xs font-semibold, rounded-xl, icon h-4 w-4 shrink-0
 * - size="md": h-12 (48px), text-sm font-semibold, rounded-xl, icon h-4 w-4 shrink-0
 */
export const BUTTON_SIZE_CLASSES = {
  sm: 'h-10 px-3.5 text-xs font-semibold rounded-xl gap-1.5',
  md: 'h-12 px-5 text-sm font-semibold rounded-xl gap-2',
};

export default function QuantityStepper({
  product,
  size = 'sm', // 'sm' | 'md'
  fullWidth = false,
  label = 'Add to Cart',
}) {
  const { cart, addToCart, updateCartQuantity } = useStore();
  const cartItem = cart.find((item) => item.id === product.id);
  const qty = cartItem?.quantity || 0;
  const maxStock = Number(product.stock ?? 0);
  const outOfStock = maxStock <= 0;

  const sizeClass = BUTTON_SIZE_CLASSES[size] || BUTTON_SIZE_CLASSES.sm;
  const minWidthClass = fullWidth
    ? 'w-full'
    : size === 'md'
    ? 'w-full sm:w-auto sm:min-w-[148px]'
    : 'w-full sm:w-[120px] sm:shrink-0';

  if (qty <= 0) {
    return (
      <button
        type="button"
        disabled={outOfStock}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          addToCart(product, 1);
        }}
        className={`btn-3d inline-flex shrink-0 items-center justify-center whitespace-nowrap bg-brand-600 text-white hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none disabled:transform-none ${sizeClass} ${minWidthClass}`}
        aria-label={outOfStock ? 'Out of stock' : `Add ${product.name} to cart`}
      >
        <ShoppingCart className="h-4 w-4 shrink-0" />
        <span>{outOfStock ? 'Out of Stock' : label}</span>
      </button>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-between overflow-hidden rounded-xl bg-brand-600 text-white shadow-sm ${
        size === 'md' ? 'h-12' : 'h-10'
      } ${minWidthClass}`}
      role="group"
      aria-label={`Quantity selector for ${product.name}`}
    >
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          updateCartQuantity(product.id, qty - 1);
        }}
        aria-label={`Decrease quantity of ${product.name}`}
        className={`flex h-full shrink-0 items-center justify-center border-r border-white/15 text-white transition hover:bg-white/15 active:bg-white/25 ${
          size === 'md' ? 'w-12' : 'w-11'
        }`}
      >
        <Minus className="h-4 w-4 shrink-0" />
      </button>

      <span
        className={`flex-1 px-2 text-center font-bold tracking-wide text-white select-none ${
          size === 'md' ? 'text-sm' : 'text-xs'
        }`}
      >
        {fullWidth ? `${qty} in Cart` : qty}
      </span>

      <button
        type="button"
        disabled={qty >= maxStock}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          updateCartQuantity(product.id, qty + 1);
        }}
        aria-label={`Increase quantity of ${product.name}`}
        className={`flex h-full shrink-0 items-center justify-center border-l border-white/15 text-white transition hover:bg-white/15 active:bg-white/25 disabled:cursor-not-allowed disabled:opacity-40 ${
          size === 'md' ? 'w-12' : 'w-11'
        }`}
      >
        <Plus className="h-4 w-4 shrink-0" />
      </button>
    </div>
  );
}
