import React from 'react';
import { Minus, Plus, ShoppingCart } from 'lucide-react';
import { useStore } from '../context/StoreContext';

/**
 * Shared Button Sizing Design System for ElectroMart Storefront:
 * - size="sm": h-10 (40px), text-xs font-semibold, rounded-xl, icon h-4 w-4 shrink-0
 * - size="md": h-12 (48px), text-sm font-semibold, rounded-xl, icon h-4 w-4 shrink-0
 */
export const BUTTON_SIZE_CLASSES = {
  sm: 'h-9 px-3 text-xs sm:h-10 sm:px-4 font-semibold rounded-full gap-1.5',
  md: 'h-12 px-6 text-sm font-semibold rounded-full gap-2',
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
        className={`inline-flex shrink-0 items-center justify-center whitespace-nowrap bg-emerald-600 text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none ${sizeClass} ${minWidthClass}`}
        aria-label={outOfStock ? 'Out of stock' : `Add ${product.name} to cart`}
      >
        <ShoppingCart className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
        <span>{outOfStock ? 'Out of Stock' : label}</span>
      </button>
    );
  }

  return (
    <div
      className={`inline-flex items-center justify-center gap-4 overflow-hidden rounded-full bg-emerald-600 px-3 text-white shadow-sm sm:gap-5 ${
        size === 'md' ? 'h-12 px-4' : 'h-9 sm:h-10'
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
        className={`flex shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/20 active:scale-95 ${
          size === 'md' ? 'h-8 w-8' : 'h-7 w-7'
        }`}
      >
        <Minus className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
      </button>

      <span
        className={`min-w-[1.5rem] whitespace-nowrap text-center font-bold tracking-wide text-white select-none ${
          size === 'md' ? 'text-sm' : 'text-xs'
        }`}
      >
        {fullWidth ? (
          <>
            <span className="sm:hidden">{qty}</span>
            <span className="hidden sm:inline">{qty} in Cart</span>
          </>
        ) : (
          qty
        )}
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
        className={`flex shrink-0 items-center justify-center rounded-full text-white transition hover:bg-white/20 active:scale-95 disabled:cursor-not-allowed disabled:opacity-35 ${
          size === 'md' ? 'h-8 w-8' : 'h-7 w-7'
        }`}
      >
        <Plus className="h-3.5 w-3.5 shrink-0 sm:h-4 sm:w-4" />
      </button>
    </div>
  );
}
