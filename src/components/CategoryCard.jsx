import React from 'react';
import { Link } from 'react-router-dom';
import { getCategoryFallback } from '../services/mockData';

function formatCategoryTitle(name = '') {
  return String(name)
    .trim()
    .toLowerCase()
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

export default function CategoryCard({ category, productCount }) {
  const displayName = formatCategoryTitle(category.name);
  const imgSrc = category.image || getCategoryFallback(category.slug);

  return (
    <Link
      to={`/products?category=${category.slug}`}
      className="group flex shrink-0 flex-col items-center text-center focus:outline-none"
      aria-label={`Browse ${displayName}`}
    >
      {/* Circular Image — Zero Text Overlay */}
      <div className="relative h-24 w-24 overflow-hidden rounded-full border-4 border-white bg-slate-100 shadow-md ring-1 ring-slate-200/80 transition-all duration-300 group-hover:scale-105 group-hover:shadow-lg group-hover:ring-slate-400 sm:h-32 sm:w-32 lg:h-36 lg:w-36">
        <img
          src={imgSrc}
          alt={displayName}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = getCategoryFallback(category.slug);
          }}
          className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-110"
        />
      </div>

      {/* Category Name Strictly Below Image */}
      <h3 className="mt-3.5 text-sm font-bold tracking-tight text-slate-900 transition-colors group-hover:text-brand-600 sm:text-base">
        {displayName}
      </h3>
    </Link>
  );
}
