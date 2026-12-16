import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Phone, Mail, MapPin, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';

export default function ContactPage() {
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    city: 'Lahore',
    type: searchParams.get('type') || 'General Inquiry',
    vehicleInfo: '',
    message: '',
  });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post('/contact', form);
      setSent(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 lg:px-8 py-12 grid md:grid-cols-12 gap-10">
      <div className="md:col-span-5 space-y-5">
        <span className="inline-block bg-[#D4AF37] text-black text-xs font-black px-3 py-1 rounded">
          CUSTOMER SUPPORT
        </span>
        <h1 className="text-3xl font-black">Contact DOOM Motors</h1>
        <p className="text-sm text-neutral-600">
          Need compatibility help, a Maximus PPF quote, or a rare part on demand? Reach us here or open our live AI Support Chat in the bottom-right corner.
        </p>

        <div className="space-y-3 text-sm pt-2">
          <p className="flex items-center gap-3 font-semibold">
            <Phone className="w-5 h-5 text-emerald-900" /> 0334-4424882 (10 AM – 9 PM Daily)
          </p>
          <p className="flex items-center gap-3 font-semibold">
            <Mail className="w-5 h-5 text-emerald-900" /> m.abdullah.shahbaz85707@gmail.com
          </p>
          <p className="flex items-center gap-3 text-neutral-600">
            <MapPin className="w-5 h-5 text-emerald-900 shrink-0" /> 18+ Outlets across Lahore, Rawalpindi, Faisalabad, Sialkot &amp; Multan
          </p>
        </div>
      </div>

      <div className="md:col-span-7 bg-neutral-50 border border-neutral-200 rounded-2xl p-6 sm:p-8">
        {sent ? (
          <div className="text-center py-10">
            <CheckCircle2 className="w-14 h-14 text-emerald-600 mx-auto" />
            <h2 className="text-xl font-black mt-3">Message Received!</h2>
            <p className="text-sm text-neutral-600 mt-1">Our support team will reach out shortly via phone or WhatsApp.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Your Full Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="border border-neutral-300 bg-white rounded-lg px-3.5 py-2.5 text-sm"
              />
              <input
                type="email"
                required
                placeholder="Email Address"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="border border-neutral-300 bg-white rounded-lg px-3.5 py-2.5 text-sm"
              />
            </div>
            <div className="grid sm:grid-cols-2 gap-3">
              <input
                type="tel"
                required
                placeholder="Phone / WhatsApp (03xx-xxxxxxx)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                className="border border-neutral-300 bg-white rounded-lg px-3.5 py-2.5 text-sm"
              />
              <select
                value={form.type}
                onChange={(e) => setForm({ ...form, type: e.target.value })}
                className="border border-neutral-300 bg-white rounded-lg px-3.5 py-2.5 text-sm"
              >
                <option>General Inquiry</option>
                <option>PPF Quote</option>
                <option>Products on Demand</option>
                <option>Corporate Order</option>
              </select>
            </div>
            <input
              type="text"
              placeholder="Car Make / Model / Year (optional, e.g. Honda Civic 2024)"
              value={form.vehicleInfo}
              onChange={(e) => setForm({ ...form, vehicleInfo: e.target.value })}
              className="w-full border border-neutral-300 bg-white rounded-lg px-3.5 py-2.5 text-sm"
            />
            <textarea
              required
              rows={4}
              placeholder="Tell us how we can help..."
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full border border-neutral-300 bg-white rounded-lg px-3.5 py-2.5 text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#111111] hover:bg-neutral-800 text-[#D4AF37] font-extrabold text-sm py-3 rounded-lg"
            >
              {loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
