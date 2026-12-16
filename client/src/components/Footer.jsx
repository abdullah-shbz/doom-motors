import React from 'react';
import { Link } from 'react-router-dom';
import { Truck, Headphones, RotateCcw, CreditCard, Mail, Phone, Star } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-neutral-200 bg-white">
      {/* 4-Pillar Trust Strip */}
      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6 grid grid-cols-2 lg:grid-cols-4 gap-6 border-b border-neutral-200">
        <div className="flex items-start gap-3">
          <Truck className="w-6 h-6 text-neutral-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-900">SHIPPING NATIONWIDE</p>
            <p className="text-xs text-neutral-500 mt-0.5">Shipped in 1–3 Days across Pakistan</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <Headphones className="w-6 h-6 text-neutral-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-900">CUSTOMER SUPPORT</p>
            <p className="text-xs text-neutral-500 mt-0.5 underline">0334-4424882</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <RotateCcw className="w-6 h-6 text-neutral-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-900">RETURN POLICY</p>
            <p className="text-xs text-neutral-500 mt-0.5">7 Days Return &amp; Exchange</p>
          </div>
        </div>
        <div className="flex items-start gap-3">
          <CreditCard className="w-6 h-6 text-neutral-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-neutral-900">PAYMENT ON DELIVERY</p>
            <p className="text-xs text-neutral-500 mt-0.5">Cash On Delivery, Bank Transfer &amp; Card</p>
          </div>
        </div>
      </div>

      {/* Main 4-Column Footer */}
      <div className="bg-neutral-50 py-12 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 text-sm">
          <div>
            <h4 className="font-bold text-neutral-900 mb-4">Contact Us</h4>
            <div className="space-y-2.5 text-neutral-600 text-xs">
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4" /> m.abdullah.shahbaz85707@gmail.com
              </p>
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4" /> 0334-4424882
              </p>
            </div>
            <Link
              to="/contact?type=Products+on+Demand"
              className="inline-block mt-4 bg-[#0070F3] hover:bg-blue-700 text-white text-xs font-bold px-5 py-2.5 rounded-md transition"
            >
              Products on Demand
            </Link>
          </div>

          <div>
            <h4 className="font-bold text-neutral-900 mb-4">Help &amp; Information</h4>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li><Link to="/store-locator" className="text-emerald-900 font-semibold hover:underline">Store Locator (18+ Branches)</Link></li>
              <li><Link to="/collections/Paint%20Protection%20Film" className="hover:text-black">Paint Protection Film (PPF) Prices</Link></li>
              <li><Link to="/collections" className="hover:text-black">All Car Accessories</Link></li>
              <li><Link to="/contact" className="hover:text-black">FAQ &amp; Help Center</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-neutral-900 mb-4">About DOOM Motors</h4>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li><Link to="/track-order" className="hover:text-black">Track Shipment</Link></li>
              <li><Link to="/collections?brand=Maximus" className="hover:text-black">Maximus Catalogue</Link></li>
              <li><Link to="/account" className="hover:text-black">My Account &amp; Invoices</Link></li>
              <li><Link to="/admin" className="hover:text-black">Admin Portal</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold text-neutral-900 mb-4">Help Center</h4>
            <ul className="space-y-2 text-xs text-neutral-600">
              <li><Link to="/contact" className="hover:text-black">Cancellation &amp; Refunds</Link></li>
              <li><Link to="/store-locator" className="text-emerald-900 hover:underline">Find Nearest Store</Link></li>
              <li><Link to="/contact?type=Corporate+Order" className="hover:text-black">Corporate Orders</Link></li>
              <li><Link to="/collections?flashSale=true" className="hover:text-black">Flash Sale &amp; Bundles</Link></li>
            </ul>
          </div>
        </div>
      </div>

      {/* Rating Bar */}
      <div className="bg-white py-3 px-4 border-t border-neutral-200 flex items-center justify-center gap-2 text-xs text-emerald-900 font-semibold">
        <span className="font-black text-sm">4.7</span>
        <span className="flex items-center">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className="w-3.5 h-3.5 fill-amber-400 text-[#D4AF37]" />
          ))}
        </span>
        <span className="text-neutral-400">|</span>
        <span>Customers rate us 4.7/5 based on 20,458 reviews.</span>
      </div>

      {/* Copyright */}
      <div className="bg-neutral-100 py-3 text-center text-xs text-neutral-500">
        Copyright © {new Date().getFullYear()}{' '}
        <span className="text-emerald-900 font-semibold">DOOM Motors</span> all rights reserved.
      </div>
    </footer>
  );
}
