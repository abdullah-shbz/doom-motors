import React, { useEffect, useState } from 'react';
import { MapPin, Phone, MessageCircle, Navigation, Clock, ChevronDown } from 'lucide-react';
import api from '../api/axios';

const CITIES = ['All', 'Lahore', 'Rawalpindi', 'Faisalabad', 'Sialkot', 'Multan'];

const FAQS = [
  ['What are your branch timings?', 'All DOOM Motors accessories stores and PPF studios are open 7 days a week from 10:00 AM to 9:00 PM.'],
  ['Which cities do you have branches in?', 'We operate 18+ outlets across 5 cities: Lahore, Rawalpindi, Faisalabad, Sialkot, and Multan.'],
  ['Which branches install PPF?', 'Dedicated PPF & Detailing Studios operate in DHA Lahore, Faisal Town, Johar Town, Rawalpindi DHA Phase 1, Faisalabad D-Ground, Sialkot Kashmir Road, and Multan Bosan Road.'],
  ['How long does a full-car PPF installation take?', 'Full-car Maximus TPU PPF is completed within 1 working day, including a complimentary 10-day aftercare check-up.'],
  ['Do I need an appointment?', 'Walk-ins are welcome for accessories. For PPF, ceramic coatings, and detailing, call or WhatsApp 0334-4424882 to book a studio bay.'],
];

export default function StoreLocatorPage() {
  const [branches, setBranches] = useState([]);
  const [city, setCity] = useState('All');
  const [type, setType] = useState('All');
  const [search, setSearch] = useState('');
  const [openFaq, setOpenFaq] = useState(4);

  useEffect(() => {
    const params = new URLSearchParams();
    if (city !== 'All') params.set('city', city);
    if (type !== 'All') params.set('type', type);
    if (search) params.set('search', search);
    api
      .get(`/branches?${params.toString()}`)
      .then((res) => setBranches(res.data.branches || []))
      .catch(() => {});
  }, [city, type, search]);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <span className="inline-block bg-[#D4AF37] text-black text-[11px] font-black uppercase px-3 py-1 rounded">
        18+ OUTLETS ACROSS PAKISTAN
      </span>
      <h1 className="text-3xl sm:text-4xl font-black mt-3">DOOM Motors Near Me</h1>
      <p className="text-sm text-neutral-600 mt-1">
        Car accessories, Maximus PPF, and detailing studios in Lahore, Rawalpindi, Faisalabad, Sialkot and Multan.
      </p>

      {/* Stats Strip (matches p.4) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        {[
          ['18+', 'Retail outlets'],
          ['5', 'Cities'],
          ['25,000+', 'Products in range'],
          ['Since 2010', 'Trusted by drivers'],
        ].map(([val, label]) => (
          <div key={label} className="bg-[#111111] text-white rounded-xl p-5 text-center">
            <p className="text-2xl font-black text-[#D4AF37]">{val}</p>
            <p className="text-xs text-neutral-400 mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="mt-8 space-y-3">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search city, area or branch (e.g. DHA, Faisal Town, Rawalpindi)..."
          className="w-full max-w-xl border border-neutral-300 rounded-xl px-4 py-3 text-sm"
        />
        <div className="flex flex-wrap gap-2">
          {CITIES.map((c) => (
            <button
              key={c}
              onClick={() => setCity(c)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition ${
                city === c ? 'bg-[#111111] text-white' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          {['All', 'Accessories', 'PPF & Detailing'].map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                type === t ? 'bg-[#D4AF37] text-black' : 'bg-neutral-100 text-neutral-600'
              }`}
            >
              {t === 'All' ? 'All stores' : t}
            </button>
          ))}
        </div>
      </div>

      {/* Branches Grid */}
      <div className="mt-8 grid md:grid-cols-2 gap-5">
        {branches.map((b) => (
          <div key={b._id} className="border border-neutral-200 rounded-2xl p-5 bg-white hover:shadow-md transition">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-black text-base text-neutral-900">{b.name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-[#111111] text-white text-[10px] font-bold px-2 py-0.5 rounded">
                    {b.city}
                  </span>
                  <span
                    className={`text-[11px] font-bold px-2 py-0.5 rounded ${
                      b.type === 'PPF & Detailing' ? 'bg-red-50 text-red-700' : 'bg-slate-100 text-amber-800'
                    }`}
                  >
                    {b.type}
                  </span>
                </div>
              </div>
              {b.isNewBranch && (
                <span className="bg-emerald-600 text-white text-[10px] font-extrabold px-2 py-0.5 rounded">NEW</span>
              )}
            </div>

            <p className="text-xs text-neutral-600 mt-3 flex items-start gap-2">
              <MapPin className="w-4 h-4 text-emerald-900 shrink-0 mt-0.5" />
              {b.address}
            </p>
            <p className="text-xs text-emerald-700 font-semibold mt-2 flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> {b.hours}
            </p>

            <div className="mt-3 bg-slate-100/70 rounded-lg px-3 py-2 text-xs flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-extrabold uppercase text-amber-800">DIRECT LINE</span>
              {(b.phones || []).map((p) => (
                <a key={p} href={`tel:${p.replace(/-/g, '')}`} className="font-bold text-neutral-900 hover:underline">
                  {p}
                </a>
              ))}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2">
              <a
                href={b.mapsUrl || `https://maps.google.com/?q=${encodeURIComponent(b.address)}`}
                target="_blank"
                rel="noreferrer"
                className="bg-[#111111] text-white text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5"
              >
                <Navigation className="w-3.5 h-3.5" /> Directions
              </a>
              <a
                href={`tel:${(b.phones?.[0] || '03344424882').replace(/-/g, '')}`}
                className="bg-[#D4AF37] text-black text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5"
              >
                <Phone className="w-3.5 h-3.5" /> Call branch
              </a>
              <a
                href={`https://wa.me/${b.whatsapp || '923344424882'}`}
                target="_blank"
                rel="noreferrer"
                className="bg-[#25D366] text-white text-xs font-bold py-2.5 rounded-lg flex items-center justify-center gap-1.5"
              >
                <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
              </a>
            </div>
          </div>
        ))}
      </div>

      {/* Branch FAQs (matches p.8) */}
      <section className="mt-14 max-w-4xl">
        <h2 className="text-2xl font-black mb-5">Branch FAQs</h2>
        <div className="space-y-2.5">
          {FAQS.map(([q, a], idx) => (
            <div key={q} className="border border-neutral-200 rounded-xl overflow-hidden">
              <button
                onClick={() => setOpenFaq(openFaq === idx ? -1 : idx)}
                className="w-full px-5 py-4 text-left flex items-center justify-between font-bold text-sm"
              >
                <span>{q}</span>
                <ChevronDown className={`w-4 h-4 transition ${openFaq === idx ? 'rotate-180' : ''}`} />
              </button>
              {openFaq === idx && (
                <div className="px-5 pb-4 text-xs text-neutral-600 leading-relaxed">{a}</div>
              )}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
