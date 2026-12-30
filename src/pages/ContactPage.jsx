import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Loader2,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  Send,
} from 'lucide-react';
import Breadcrumb from '../components/Breadcrumb';
import { contactsApi } from '../services/api';

const INITIAL_FORM = {
  name: '',
  email: '',
  phone: '',
  subject: '',
  message: '',
};

const CONTACT_INFO = [
  {
    icon: MapPin,
    label: 'Office Address',
    value: 'Indiranagar, Bengaluru, India',
    iconBg: 'bg-blue-50 text-blue-600',
  },
  {
    icon: Phone,
    label: 'Phone',
    value: '+91 80 4000 1234',
    href: 'tel:+918040001234',
    iconBg: 'bg-emerald-50 text-emerald-600',
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'support@bhoomimart.in',
    href: 'mailto:support@bhoomimart.in',
    iconBg: 'bg-amber-50 text-amber-600',
  },
  {
    icon: Clock,
    label: 'Business Hours',
    value: 'Mon – Sat, 9:00 AM – 7:00 PM',
    iconBg: 'bg-slate-100 text-slate-700',
  },
];

export default function ContactPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (field) => (e) => {
    setForm((prev) => ({ ...prev, [field]: e.target.value }));
    if (error) setError('');
    if (submitted) setSubmitted(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const fullName = form.name.trim();
    const email = form.email.trim();
    const phone = form.phone.trim();
    const subject = form.subject.trim();
    const message = form.message.trim();

    if (!fullName || !email || !message) {
      setError('Please fill in your name, email, and message.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('Please enter a valid email address.');
      return;
    }
    if (phone && !/^\d{10}$/.test(phone)) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await contactsApi.submit({ fullName, email, phone, subject, message });
      setSubmitted(true);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err?.message || 'Could not send your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <Breadcrumb items={[{ label: 'Contact Us' }]} />

      {/* Header */}
      <div className="rounded-3xl bg-gradient-to-r from-navy-900 via-slate-800 to-slate-900 px-6 py-10 text-center text-white shadow-sm sm:px-10">
        <div className="mx-auto inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-amber-300 backdrop-blur-sm">
          <MessageSquare className="h-3.5 w-3.5" />
          Get in Touch
        </div>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-4xl">
          Contact Us
        </h1>
        <p className="mx-auto mt-2 max-w-2xl text-sm leading-relaxed text-slate-300">
          Have a question about our products, orders, or becoming a BHOOMIMART partner?
          Reach out to us and our team will respond shortly.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-5">
        {/* Left: Contact Information */}
        <div className="space-y-4 lg:col-span-2">
          <div className="surface-3d rounded-3xl p-6">
            <h2 className="text-lg font-bold text-slate-900">Contact Information</h2>
            <p className="mt-1 text-xs text-slate-500">
              You can reach us directly through any of the channels below.
            </p>

            <div className="mt-6 space-y-4">
              {CONTACT_INFO.map((item) => (
                <div key={item.label} className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${item.iconBg}`}
                  >
                    <item.icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {item.label}
                    </p>
                    {item.href ? (
                      <a
                        href={item.href}
                        className="mt-0.5 block text-sm font-semibold text-slate-800 hover:text-brand-600 hover:underline"
                      >
                        {item.value}
                      </a>
                    ) : (
                      <p className="mt-0.5 text-sm font-semibold text-slate-800">{item.value}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Contact Form */}
        <div className="surface-3d rounded-3xl p-5 sm:p-8 lg:col-span-3">
          <h2 className="text-lg font-bold text-slate-900">Send Us a Message</h2>
          <p className="mt-1 text-xs text-slate-500">
            Fill out the form below and we will get back to you as soon as possible.
          </p>

          {submitted && (
            <div
              role="status"
              className="mt-5 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800"
            >
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">Message received!</p>
                <p className="mt-0.5 text-xs text-emerald-700">
                  Thank you for contacting BHOOMIMART. We will reach out to you soon.
                </p>
              </div>
            </div>
          )}

          {error && (
            <div
              role="alert"
              className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-700"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={handleChange('name')}
                  placeholder="Enter your name"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={handleChange('email')}
                  placeholder="you@example.com"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Phone Number
                </label>
                <input
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  pattern="[0-9]{10}"
                  title="Please enter a valid 10-digit mobile number"
                  value={form.phone}
                  onChange={(e) => {
                    const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
                    setForm((prev) => ({ ...prev, phone: digits }));
                    if (error) setError('');
                  }}
                  placeholder="9876543210"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                  Subject
                </label>
                <input
                  type="text"
                  value={form.subject}
                  onChange={handleChange('subject')}
                  placeholder="Order help, partnership, etc."
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                Message <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                value={form.message}
                onChange={handleChange('message')}
                placeholder="Write your message here..."
                className="w-full resize-none rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="submit"
                disabled={submitting}
                className="btn-3d inline-flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
