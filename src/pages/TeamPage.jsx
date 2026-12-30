import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Globe2, Handshake, Store, TrendingUp, Users } from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import TeamSection from '../components/TeamSection';
import { normalizeTeamMember, teamApi } from '../services/api';

const NETWORK_PILLARS = [
  {
    step: '01',
    icon: Handshake,
    title: 'Connect & Partner',
    desc: 'Entrepreneurs from different regions join the BHOOMIMART network to represent trusted home brands.',
    tag: 'Regional Network',
    accentBar: 'from-blue-500 to-indigo-600',
    iconGrad: 'from-blue-500 to-indigo-600',
    numTint: 'text-blue-100',
    tagStyle: 'bg-blue-50 text-blue-700 ring-blue-100',
    hoverBorder: 'hover:border-blue-200',
  },
  {
    step: '02',
    icon: Store,
    title: 'Sell Quality Products',
    desc: 'Partners offer curated Electronics, Electrical essentials, and Furniture directly to customers.',
    tag: '3 Core Categories',
    accentBar: 'from-amber-400 to-orange-500',
    iconGrad: 'from-amber-400 to-orange-500',
    numTint: 'text-amber-100',
    tagStyle: 'bg-amber-50 text-amber-700 ring-amber-100',
    hoverBorder: 'hover:border-amber-200',
  },
  {
    step: '03',
    icon: TrendingUp,
    title: 'Grow Together',
    desc: 'Everyone builds their own thriving business backed by reliable supply and dedicated support.',
    tag: 'Dedicated Support',
    accentBar: 'from-emerald-500 to-teal-600',
    iconGrad: 'from-emerald-500 to-teal-600',
    numTint: 'text-emerald-100',
    tagStyle: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
    hoverBorder: 'hover:border-emerald-200',
  },
];

export default function TeamPage() {
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError(null);
    teamApi
      .list()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setMembers(list.map(normalizeTeamMember).filter(Boolean));
      })
      .catch((err) => {
        if (active) setError(err?.message || 'Could not load team members.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const activeCount = members.filter((m) => m.isActive !== false).length;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:space-y-12 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <Breadcrumb items={[{ label: 'Our Team' }]} />

      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-navy-900 to-slate-800 px-5 py-10 text-center text-white shadow-lg sm:px-12 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_circle_at_50%_0%,rgba(255,255,255,0.08),transparent_65%)]"
        />
        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
            <Globe2 className="h-3.5 w-3.5" />
            Our Partner Network
          </span>
          <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:mt-5 sm:text-5xl">
            Our Team &amp; Business Partners
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            Independent entrepreneurs and partners connected across regions, selling
            BHOOMIMART products and growing their own businesses together.
          </p>

          {!loading && activeCount > 0 && (
            <div className="mt-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              <Users className="h-3.5 w-3.5 text-emerald-300" />
              <span>
                {activeCount} Active {activeCount === 1 ? 'Partner' : 'Partners'}
              </span>
            </div>
          )}
        </div>
      </section>

      {/* 2. Live Team Cards Grid (Image above, Name & Designation below) */}
      <section>
        <TeamSection
          members={members}
          loading={loading}
          error={error}
          showHeader={false}
        />
      </section>

      {/* 3. How Our Partner Network Works */}
      <section className="space-y-8 border-y border-slate-200/80 py-12">
        <div className="text-center">
          <span className="inline-flex items-center rounded-full bg-slate-100 px-3.5 py-1 text-[11px] font-bold uppercase tracking-wider text-slate-600">
            How It Works
          </span>
          <h2 className="mt-2.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            One Brand, Many Growing Businesses
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
            Three simple steps that connect local partners with dependable home essentials.
          </p>
        </div>

        <div className="relative grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Subtle connecting journey line on desktop */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-16 top-1/2 hidden h-px border-t-2 border-dashed border-slate-200 md:block"
          />

          {NETWORK_PILLARS.map((item) => (
            <div
              key={item.step}
              className={`relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg ${item.hoverBorder}`}
            >
              {/* Top Color Accent Bar */}
              <div
                className={`absolute inset-x-0 top-0 h-1.5 bg-gradient-to-r ${item.accentBar}`}
              />

              {/* Icon + Watermark Step Number */}
              <div className="flex items-start justify-between">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${item.iconGrad} text-white shadow-md`}
                >
                  <item.icon className="h-5 w-5" />
                </div>
                <span
                  className={`select-none text-4xl font-black leading-none tracking-tight ${item.numTint}`}
                >
                  {item.step}
                </span>
              </div>

              {/* Title + Description */}
              <h3 className="mt-5 text-lg font-extrabold tracking-tight text-slate-900">
                {item.title}
              </h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {item.desc}
              </p>

              {/* Bottom Highlight Pill */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <span
                  className={`inline-flex items-center rounded-full px-3 py-1 text-[11px] font-bold ring-1 ${item.tagStyle}`}
                >
                  Step {item.step} · {item.tag}
                </span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Join Our Network CTA */}
      <section className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-gradient-to-r from-slate-950 via-navy-900 to-slate-800 px-6 py-9 text-center text-white shadow-lg sm:flex-row sm:px-10 sm:text-left">
        <div>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Want to partner with BHOOMIMART?
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Reach out to our team to learn how you can connect and grow your business with us.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-slate-100"
          >
            Contact Us
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            Explore Products
          </Link>
        </div>
      </section>
    </div>
  );
}
