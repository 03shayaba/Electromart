import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Armchair,
  ArrowRight,
  Award,
  CheckCircle2,
  Globe2,
  Headphones,
  Lightbulb,
  ShieldCheck,
  Sparkles,
  Target,
  Truck,
  Tv,
  Users,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import TeamSection from '../components/TeamSection';
import { normalizeTeamMember, teamApi } from '../services/api';

const HERO_HIGHLIGHTS = [
  {
    icon: Tv,
    value: '3 Core',
    label: 'Departments',
    sub: 'Electronics, Electrical & Furniture',
    iconClass: 'bg-blue-500/20 text-blue-300 ring-1 ring-blue-400/30',
  },
  {
    icon: ShieldCheck,
    value: '100%',
    label: 'Genuine Products',
    sub: 'Brand-verified warranty support',
    iconClass: 'bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30',
  },
  {
    icon: Truck,
    value: '₹5,000+',
    label: 'Free Delivery',
    sub: 'Safe doorstep shipping across regions',
    iconClass: 'bg-amber-500/20 text-amber-300 ring-1 ring-amber-400/30',
  },
  {
    icon: Users,
    value: 'Direct',
    label: 'Partner Network',
    sub: 'Empowering independent sellers',
    iconClass: 'bg-violet-500/20 text-violet-300 ring-1 ring-violet-400/30',
  },
];

const STORY_POINTS = [
  'Curated products across Electronics, Electrical & Furniture',
  'Transparent pricing with genuine brand warranty',
  'Fast support for homeowners & partner businesses',
];

const CATEGORY_PILLARS = [
  {
    icon: Tv,
    title: 'Electronics',
    desc: 'Smart TVs, refrigerators, washing machines, inverter ACs, microwaves, and home theatre systems.',
    tags: ['Smart TVs', 'Refrigerators', 'ACs'],
    to: '/products?category=electronics',
    accentBar: 'from-blue-500 to-indigo-600',
    iconBg: 'bg-blue-50 text-blue-600 ring-1 ring-blue-100',
    tagBg: 'bg-blue-50/70 text-blue-700',
    linkText: 'text-blue-600',
  },
  {
    icon: Lightbulb,
    title: 'Electrical',
    desc: 'BLDC ceiling fans, warm LED lighting, modular switches, copper wires, MCBs, and safety gear.',
    tags: ['BLDC Fans', 'LED Lights', 'Switches'],
    to: '/products?category=electrical',
    accentBar: 'from-amber-400 to-orange-500',
    iconBg: 'bg-amber-50 text-amber-600 ring-1 ring-amber-100',
    tagBg: 'bg-amber-50/80 text-amber-700',
    linkText: 'text-amber-700',
  },
  {
    icon: Armchair,
    title: 'Furniture',
    desc: 'Modern sofas, solid wood beds, wardrobes, dining sets, ergonomic chairs, and study tables.',
    tags: ['Sofas', 'Beds', 'Wardrobes'],
    to: '/products?category=furniture',
    accentBar: 'from-emerald-500 to-teal-600',
    iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-100',
    tagBg: 'bg-emerald-50/80 text-emerald-700',
    linkText: 'text-emerald-700',
  },
];

const WHY_CHOOSE_US = [
  {
    icon: ShieldCheck,
    title: 'Verified Quality',
    desc: 'Authentic products from trusted brands with assured warranty coverage.',
    gradient: 'from-blue-500 to-blue-600',
  },
  {
    icon: Globe2,
    title: 'Partner Network',
    desc: 'Connected sellers & business partners serving customers across regions.',
    gradient: 'from-indigo-500 to-violet-600',
  },
  {
    icon: Truck,
    title: 'Safe Delivery',
    desc: 'Careful doorstep delivery with free shipping on orders above ₹5,000.',
    gradient: 'from-emerald-500 to-teal-600',
  },
  {
    icon: Headphones,
    title: 'Dedicated Support',
    desc: 'Responsive help for product queries, orders, and after-sales care.',
    gradient: 'from-amber-500 to-orange-500',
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
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:space-y-12 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
      <Breadcrumb items={[{ label: 'About Us' }]} />

      {/* 1. Hero Section (Balanced Split Layout) */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-navy-900 to-slate-900 px-5 py-9 text-white shadow-xl sm:px-10 sm:py-12 lg:px-12 lg:py-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: 'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
            backgroundSize: '24px 24px',
          }}
        />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
          {/* Left Copy */}
          <div className="text-center lg:col-span-7 lg:text-left">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              About BHOOMIMART
            </span>
            <h1 className="mt-4 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-[42px]">
              Trusted Essentials for{' '}
              <span className="bg-gradient-to-r from-amber-200 via-amber-300 to-yellow-200 bg-clip-text text-transparent">
                Every Modern Home
              </span>
            </h1>
            <p className="mx-auto mt-3.5 max-w-xl text-sm leading-relaxed text-slate-300 sm:text-[15px] lg:mx-0">
              We bring together dependable Electronics, energy-saving Electricals, and crafted
              Furniture — helping families upgrade their spaces while empowering independent
              business partners to grow with us.
            </p>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-3 lg:justify-start">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-500"
              >
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/15"
              >
                Contact Our Team
              </Link>
            </div>
          </div>

          {/* Right 2x2 Highlight Grid */}
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
            {HERO_HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="rounded-2xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-md transition hover:border-white/20 hover:bg-white/[0.09]"
              >
                <div
                  className={`flex h-9 w-9 items-center justify-center rounded-xl ${item.iconClass}`}
                >
                  <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
                </div>
                <p className="mt-3 text-lg font-extrabold tracking-tight text-white sm:text-xl">
                  {item.value}
                </p>
                <p className="text-xs font-semibold text-slate-200">{item.label}</p>
                <p className="mt-0.5 hidden text-[11px] leading-snug text-slate-400 sm:block">
                  {item.sub}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Story & Mission (Clean Editorial 2-Column) */}
      <section className="grid grid-cols-1 gap-5 md:grid-cols-12 md:gap-6">
        <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm sm:p-8 md:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-blue-700">
            <Award className="h-3.5 w-3.5" />
            Our Story
          </span>
          <h2 className="mt-3 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
            Focused on What Matters Most
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Instead of trying to sell everything, BHOOMIMART focuses deeply on the three
            pillars that shape every home and workspace —{' '}
            <strong className="text-slate-800">Electronics</strong>,{' '}
            <strong className="text-slate-800">Electrical</strong>, and{' '}
            <strong className="text-slate-800">Furniture</strong>. That focus helps us deliver
            better quality, clearer pricing, and dependable service.
          </p>
          <ul className="mt-5 space-y-2.5">
            {STORY_POINTS.map((point) => (
              <li key={point} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
                <span>{point}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl border border-slate-200/80 bg-gradient-to-br from-slate-50 via-white to-blue-50/50 p-6 shadow-sm sm:p-8 md:col-span-5">
          <div>
            <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-900 to-navy-900 text-white shadow-sm">
              <Target className="h-5 w-5" />
            </div>
            <p className="mt-4 text-[11px] font-bold uppercase tracking-wider text-slate-400">
              What Drives Us
            </p>
            <h2 className="mt-1 text-xl font-extrabold tracking-tight text-slate-900 sm:text-2xl">
              Our Mission
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              To make quality home products accessible and transparent for customers while
              building a connected network of partners who run and scale their own businesses
              under the BHOOMIMART name.
            </p>
          </div>
          <div className="mt-6 flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-white/80 px-4 py-3 backdrop-blur-sm">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
              <Globe2 className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900">Built for Families & Partners</p>
              <p className="truncate text-[11px] text-slate-500">
                Reliable products backed by local care
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 3. What We Offer (3 Category Cards) */}
      <section className="space-y-6">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
            Our Departments
          </p>
          <h2 className="mt-1.5 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            What We Offer
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-500">
            Three carefully curated categories built to cover every essential room in your home.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3 md:gap-6">
          {CATEGORY_PILLARS.map((item) => (
            <Link
              key={item.title}
              to={item.to}
              className="group relative flex flex-col overflow-hidden rounded-3xl border border-slate-200/80 bg-white p-6 shadow-sm transition-shadow hover:border-slate-300 hover:shadow-md sm:p-7"
            >
              <div
                className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${item.accentBar}`}
              />
              <div className="flex items-center justify-between gap-3">
                <div
                  className={`flex h-12 w-12 items-center justify-center rounded-2xl ${item.iconBg}`}
                >
                  <item.icon className="h-6 w-6" />
                </div>
                <span
                  className={`inline-flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 ${item.linkText} transition group-hover:bg-slate-100`}
                >
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
              <h3 className="mt-5 text-lg font-extrabold text-slate-900">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">
                {item.desc}
              </p>
              <div className="mt-4 flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${item.tagBg}`}
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. Why Choose Us (2x2 Mobile / 4-Col Desktop Elevated Cards) */}
      <section className="space-y-6">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
            Our Promise
          </p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Why Choose BHOOMIMART
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((item) => (
            <div
              key={item.title}
              className="flex flex-col items-center rounded-2xl border border-slate-200/80 bg-white p-4 text-center shadow-sm transition-shadow hover:shadow-md sm:p-6"
            >
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${item.gradient} text-white shadow-sm sm:h-12 sm:w-12`}
              >
                <item.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-3.5 text-xs font-extrabold text-slate-900 sm:mt-4 sm:text-sm">
                {item.title}
              </h3>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 sm:text-xs">
                {item.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Live Team & Business Partners (GET /teams) */}
      <section className="rounded-3xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-10">
        <TeamSection members={teamMembers} loading={teamLoading} error={teamError} />
      </section>

      {/* 6. Call To Action */}
      <section className="relative flex flex-col items-center justify-between gap-5 overflow-hidden rounded-3xl bg-gradient-to-r from-slate-950 via-navy-900 to-slate-900 px-6 py-8 text-center text-white shadow-lg sm:flex-row sm:px-10 sm:py-10 sm:text-left">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-blue-500/20 blur-3xl"
        />
        <div className="relative">
          <h2 className="text-xl font-extrabold sm:text-2xl">
            Ready to upgrade your space?
          </h2>
          <p className="mt-1 text-sm text-slate-300">
            Explore our latest collections or reach out to our team for support.
          </p>
        </div>
        <div className="relative flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/products"
            className="inline-flex items-center gap-2 rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-500"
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
