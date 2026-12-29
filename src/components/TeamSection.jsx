import React, { useMemo, useState } from 'react';
import { Globe2 } from 'lucide-react';

function getInitials(name = '') {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() || '')
      .join('') || 'BM'
  );
}

const FALLBACK_GRADIENTS = [
  'from-slate-800 via-navy-900 to-slate-950',
  'from-emerald-900 via-slate-900 to-slate-950',
  'from-indigo-950 via-slate-900 to-slate-950',
  'from-stone-800 via-slate-900 to-slate-950',
];

function TeamMemberCard({ member, index }) {
  const [imgError, setImgError] = useState(false);
  const showImage = Boolean(member.image) && !imgError;
  const gradient = FALLBACK_GRADIENTS[index % FALLBACK_GRADIENTS.length];

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm transition-shadow duration-300 hover:shadow-lg">
      {/* Clean Unobstructed Portrait Image */}
      <div className="relative aspect-[4/4] w-full overflow-hidden bg-slate-100">
        {showImage ? (
          <img
            src={member.image}
            alt={member.name}
            loading="lazy"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-105"
          />
        ) : (
          <div
            className={`flex h-full w-full items-center justify-center bg-gradient-to-br ${gradient}`}
          >
            <span className="select-none text-5xl font-extrabold tracking-tight text-white/30">
              {getInitials(member.name)}
            </span>
          </div>
        )}
      </div>

      {/* Name & Designation Below Image */}
      <div className="px-5 py-4 text-center">
        <h3 className="truncate text-lg font-extrabold tracking-tight text-slate-900">
          {member.name}
        </h3>
        <p className="mt-1 text-xs font-semibold uppercase tracking-[0.14em] text-brand-600">
          {member.designation}
        </p>
      </div>
    </article>
  );
}

export default function TeamSection({
  members = [],
  loading = false,
  error = null,
  title = 'Our Team & Business Partners',
  subtitle = 'Independent entrepreneurs and partners connected across regions, selling BHOOMIMART products and growing their own businesses together.',
  showHeader = true,
}) {
  const activeMembers = useMemo(
    () =>
      members
        .filter((m) => m.isActive !== false)
        .sort((a, b) => (a.order ?? 99) - (b.order ?? 99)),
    [members]
  );

  // Choose balanced grid columns based on member count
  const gridColsClass =
    activeMembers.length === 1
      ? 'grid-cols-1 max-w-xs mx-auto'
      : activeMembers.length === 2
      ? 'grid-cols-1 sm:grid-cols-2 max-w-2xl mx-auto'
      : activeMembers.length === 3
      ? 'grid-cols-1 sm:grid-cols-3 max-w-5xl mx-auto'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';

  return (
    <section className="space-y-10">
      {/* Section Header */}
      {showHeader && (
        <div className="flex flex-col items-center text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">
            <Globe2 className="h-3.5 w-3.5 text-brand-600" />
            Our Partner Network
          </span>
          <h2 className="mt-3 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            {title}
          </h2>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-slate-500">
            {subtitle}
          </p>
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-6 sm:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="aspect-[4/5] w-full animate-pulse rounded-3xl bg-slate-200"
            />
          ))}
        </div>
      )}

      {/* Error */}
      {!loading && error && (
        <div
          role="alert"
          className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-center text-sm font-medium text-rose-700"
        >
          {error}
        </div>
      )}

      {/* Empty */}
      {!loading && !error && activeMembers.length === 0 && (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-12 text-center text-sm text-slate-500">
          No business partners found.
        </div>
      )}

      {/* Editorial Portrait Cards Grid */}
      {!loading && !error && activeMembers.length > 0 && (
        <div className={`grid gap-6 ${gridColsClass}`}>
          {activeMembers.map((member, index) => (
            <TeamMemberCard
              key={member.id || member._id || `${member.name}-${index}`}
              member={member}
              index={index}
            />
          ))}
        </div>
      )}
    </section>
  );
}
