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
  },
  {
    step: '02',
    icon: Store,
    title: 'Sell Quality Products',
    desc: 'Partners offer curated Electronics, Electrical essentials, and Furniture directly to customers.',
  },
  {
    step: '03',
    icon: TrendingUp,
    title: 'Grow Together',
    desc: 'Everyone builds their own thriving business backed by reliable supply and dedicated support.',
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
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Breadcrumb items={[{ label: 'Our Team' }]} />

      {/* 1. Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-navy-900 to-slate-800 px-6 py-14 text-center text-white shadow-lg sm:px-12 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_circle_at_50%_0%,rgba(255,255,255,0.08),transparent_65%)]"
        />
        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
            <Globe2 className="h-3.5 w-3.5" />
            Our Partner Network
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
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
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            How It Works
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            One Brand, Many Growing Businesses
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {NETWORK_PILLARS.map((item) => (
            <div
              key={item.step}
              className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-navy-900">
                  <item.icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-extrabold tracking-widest text-slate-300">
                  {item.step}
                </span>
              </div>
              <h3 className="mt-5 text-base font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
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
