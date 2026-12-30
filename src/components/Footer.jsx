import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ShieldCheck, Truck, Zap, RotateCcw } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="footer-3d mt-10 bg-gradient-to-b from-navy-900 via-slate-900 to-slate-950 text-slate-300 sm:mt-16">
      {/* Trust Highlights */}
      <div className="border-b border-slate-800">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-4 px-4 py-7 sm:gap-6 sm:px-6 sm:py-8 lg:grid-cols-4 lg:px-8">
          {[
            { icon: Truck, title: 'Free Delivery', desc: 'On all orders above ₹5,000' },
            { icon: ShieldCheck, title: 'Warranty Assured', desc: 'Up to 5 years on furniture' },
            { icon: RotateCcw, title: 'Easy Returns', desc: '10-day hassle-free returns' },
            { icon: Zap, title: 'Certified Quality', desc: 'Energy-efficient appliances' },
          ].map((item) => (
            <div key={item.title} className="flex items-start gap-2.5 sm:gap-3.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-800 text-brand-400 sm:h-10 sm:w-10">
                <item.icon className="h-4 w-4 sm:h-5 sm:w-5" />
              </div>
              <div className="min-w-0">
                <h4 className="text-xs font-semibold text-white sm:text-sm">{item.title}</h4>
                <p className="mt-0.5 text-[11px] leading-snug text-slate-400 sm:text-xs">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Main Footer Grid (Balanced 3 Columns — Newsletter Removed) */}
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-8 sm:grid-cols-2 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-3 lg:px-8">
        <div>
          <Link
            to="/"
            className="inline-flex items-center rounded-xl bg-white px-3 py-1.5 shadow-sm"
            aria-label="BHOOMIMART Home"
          >
            <img
              src="/bhoomi-black(1).webp"
              alt="BHOOMIMART"
              className="h-8 w-auto object-contain"
            />
          </Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
            Your trusted destination for home Electronics, designer Electrical fixtures,
            and crafted Furniture designed for contemporary living.
          </p>
          <div className="mt-5 space-y-2 text-xs text-slate-400">
            <p className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-slate-500" />
              Indiranagar, Bengaluru, India
            </p>
            <p className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-slate-500" />
              +91 80 4000 1234
            </p>
            <p className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-slate-500" />
              support@bhoomimart.in
            </p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Shop Categories</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/products?category=electronics" className="transition hover:text-white">Electronics &amp; Appliances</Link></li>
            <li><Link to="/products?category=electrical" className="transition hover:text-white">Electrical &amp; Lighting</Link></li>
            <li><Link to="/products?category=furniture" className="transition hover:text-white">Furniture &amp; Living</Link></li>
            <li><Link to="/products?deals=true" className="transition hover:text-white">Special Deals</Link></li>
            <li><Link to="/products" className="transition hover:text-white">All Products</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Customer Care</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            <li><Link to="/account" className="transition hover:text-white">My Account</Link></li>
            <li><Link to="/cart" className="transition hover:text-white">Shopping Cart</Link></li>
            <li><Link to="/wishlist" className="transition hover:text-white">Wishlist</Link></li>
            <li><Link to="/team" className="transition hover:text-white">Our Team</Link></li>
            <li><Link to="/about" className="transition hover:text-white">About Us</Link></li>
            <li><Link to="/contact" className="transition hover:text-white">Contact Us</Link></li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-slate-800 py-5">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-4 text-xs text-slate-500 sm:flex-row sm:px-6 lg:px-8">
          <p>© 2026 BHOOMIMART. All rights reserved.</p>
          <p>Images licensed via Pexels · Strictly Electronics, Electrical &amp; Furniture.</p>
        </div>
      </div>
    </footer>
  );
}
