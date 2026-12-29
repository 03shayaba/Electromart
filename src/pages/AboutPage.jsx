import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Armchair,
  ArrowRight,
  Globe2,
  Headphones,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
  Tv,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import TeamSection from '../components/TeamSection';
import { normalizeTeamMember, teamApi } from '../services/api';

const CATEGORY_PILLARS = [
  {
    icon: Tv,
    title: 'Electronics',
    desc: 'Smart TVs, refrigerators, washing machines, inverter ACs, microwaves, and home theatre systems.',
    to: '/products?category=electronics',
    accentBar: 'from-blue-500 to-blue-600',
    iconBg: 'bg-blue-50 text-blue-600',
    linkText: 'text-blue-600',
  },
  {
    icon: Lightbulb,
    title: 'Electrical',
    desc: 'BLDC ceiling fans, warm LED lighting, modular switches, copper wires, MCBs, and safety gear.',
    to: '/products?category=electrical',
    accentBar: 'from-amber-400 to-amber-500',
    iconBg: 'bg-amber-50 text-amber-600',
    linkText: 'text-amber-700',
  },
  {
    icon: Armchair,
    title: 'Furniture',
    desc: 'Modern sofas, solid wood beds, wardrobes, dining sets, ergonomic chairs, and study tables.',
    to: '/products?category=furniture',
    accentBar: 'from-emerald-500 to-emerald-600',
    iconBg: 'bg-emerald-50 text-emerald-600',
    linkText: 'text-emerald-700',
  },
];

const WHY_CHOOSE_US = [
  {
    icon: ShieldCheck,
    title: 'Verified Quality',
    desc: 'Authentic products from trusted brands with assured warranty coverage.',
  },
  {
    icon: Globe2,
    title: 'Partner Network',
    desc: 'Connected sellers & business partners serving customers across regions.',
  },
  {
    icon: Truck,
    title: 'Safe Delivery',
    desc: 'Careful doorstep delivery with free shipping on orders above ₹5,000.',
  },
  {
    icon: Headphones,
    title: 'Dedicated Support',
    desc: 'Responsive help for product queries, orders, and after-sales care.',
  },
];

export default function AboutPage() {
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamLoading, setTeamLoading] = useState(true);
  const [teamError, setTeamError] = useState(null);

  useEffect(() => {
    let active = true;
    teamApi
      .list()
      .then((res) => {
        if (!active) return;
        const list = Array.isArray(res?.data) ? res.data : Array.isArray(res) ? res : [];
        setTeamMembers(list.map(normalizeTeamMember).filter(Boolean));
      })
      .catch((err) => {
        if (active) setTeamError(err?.message || 'Could not load team members.');
      })
      .finally(() => {
        if (active) setTeamLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <Breadcrumb items={[{ label: 'About Us' }]} />

      {/* 1. Hero Section */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-navy-900 to-slate-800 px-6 py-14 text-center text-white shadow-lg sm:px-12 sm:py-20">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(600px_circle_at_50%_0%,rgba(255,255,255,0.08),transparent_65%)]"
        />
        <div className="relative mx-auto max-w-3xl">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5" />
            About BHOOMIMART
          </span>
          <h1 className="mt-5 text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl">
            Trusted Essentials for Every Modern Home
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
            We bring together dependable Electronics, energy-saving Electricals, and crafted
            Furniture — helping families upgrade their spaces and empowering independent
            business partners to grow with us.
          </p>
        </div>
      </section>

      {/* 2. Story & Mission (Clean 2-Column) */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm sm:p-9">
          <p className="text-xs font-bold uppercase tracking-wider text-brand-600">
            Our Story
          </p>
          <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-slate-900">
            Focused on What Matters Most
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            Instead of trying to sell everything, BHOOMIMART focuses deeply on the three
            pillars that shape every home and workspace —{' '}
            <strong className="text-slate-800">Electronics</strong>,{' '}
            <strong className="text-slate-800">Electrical</strong>, and{' '}
            <strong className="text-slate-800">Furniture</strong>. That focus helps us deliver
            better quality, clearer pricing, and dependable service.
          </p>
        </div>

        <div className="rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-50 to-slate-100/70 p-7 shadow-sm sm:p-9">
          <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-navy-900 text-white shadow-sm">
            <Target className="h-5 w-5" />
          </div>
          <h2 className="mt-4 text-2xl font-extrabold tracking-tight text-slate-900">
            Our Mission
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-slate-600">
            To make quality home products accessible and transparent for customers while
            building a connected network of partners who run and scale their own businesses
            under the BHOOMIMART name.
          </p>
        </div>
      </section>

      {/* 3. What We Offer (3 Category Cards) */}
      <section className="space-y-6">
        <div className="text-center">
          <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
            Our Departments
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            What We Offer
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {CATEGORY_PILLARS.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-7 shadow-sm transition hover:border-slate-300 hover:shadow-md"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accentBar}`}
              />
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconBg}`}
              >
                <item.icon className="h-6 w-6" />
              </div>
              <h3 className="mt-5 text-lg font-bold text-slate-900">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {item.desc}
              </p>
              <span
                className={`mt-5 inline-flex items-center gap-1.5 text-xs font-bold ${item.linkText}`}
              >
                Explore {item.title}
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Why Choose Us (Open 4-Column Grid) */}
      <section className="space-y-6 border-y border-slate-200/80 py-10">
        <div className="text-center">
          <h2 className="text-2xl font-extrabold tracking-tight text-slate-900">
            Why Choose BHOOMIMART
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item) => (
            <div key={item.title} className="flex flex-col items-center text-center">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-slate-200 bg-white text-navy-900 shadow-sm">
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 text-sm font-bold text-slate-900">{item.title}</h3>
              <p className="mt-1.5 max-w-xs text-xs leading-relaxed text-slate-500">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Live Team & Business Partners (GET /teams) */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-10">
        <TeamSection members={teamMembers} loading={teamLoading} error={teamError} />
      </section>

      {/* 6. Call To Action */}
      <section className="flex flex-col items-center justify-between gap-5 rounded-3xl bg-gradient-to-r from-slate-950 via-navy-900 to-slate-800 px-6 py-9 text-center text-white shadow-lg sm:flex-row sm:px-10 sm:text-left">
        <div>
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Ready to upgrade your space?
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Explore our latest collections or reach out to our team for support.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-sm font-bold text-slate-900 shadow-sm transition hover:bg-slate-100"
          >
            Explore Products
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            Contact Us
          </Link>
        </div>
      </section>
    </div>
  );
}
