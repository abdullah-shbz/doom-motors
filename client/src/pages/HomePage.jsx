import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Phone,
  Volume2,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Shield,
  Sparkles,
  Sun,
  Gauge,
  Car,
  Wrench,
  Speaker,
  Armchair,
  ArrowRight,
  RotateCw,
  X,
} from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

const TOP_CATEGORIES = [
  { name: 'LED & Lighting', bg: 'bg-slate-200/80', img: '/images/prod-maximus-led.svg' },
  { name: 'Car Care', bg: 'bg-slate-200/80', img: '/images/prod-car-care.svg' },
  { name: 'Interior', bg: 'bg-slate-200/80', img: '/images/prod-tpe-mats.svg' },
  { name: 'Paint Protection Film', bg: 'bg-blue-100', img: '/images/prod-ppf.svg' },
  { name: 'Exterior', bg: 'bg-slate-200/80', img: '/images/prod-door-guard.svg' },
  { name: 'Modifications', bg: 'bg-emerald-950/10', img: '/images/prod-byd-bullbar.svg' },
  { name: 'Gadgets', bg: 'bg-slate-200/80', img: '/images/prod-gadget.svg' },
  { name: 'Alloy Rims', bg: 'bg-slate-200/80', img: '/images/prod-alloy-rims.svg' },
  { name: 'Horns', bg: 'bg-emerald-100', img: '/images/prod-horn.svg' },
  { name: 'Exterior', label: 'Door Guards', bg: 'bg-slate-200/80', img: '/images/prod-exterior.svg' },
  { name: 'Interior', label: 'TPE Floor Mats', bg: 'bg-slate-200/80', img: '/images/prod-tpe-mats.svg' },
  { name: 'LED & Lighting', label: 'Flash Sale', bg: 'bg-slate-200/80', img: '/images/prod-corolla-brake-lamp.svg' },
];

const COMPARISON_ROWS = [
  ['Product Range', 'Extensive (25,000+ products)', 'Limited variety', 'warn'],
  ['Brands', 'Includes Maximus and more', 'Mostly generic or unbranded', 'bad'],
  ['Warranty Items', '10,000+ products with warranty', 'Rarely offer warranty', 'bad'],
  ['Online Ordering', 'Fully online with COD', 'Mostly offline or manual', 'bad'],
  ['Nationwide Delivery', 'Yes, all across Pakistan', 'Limited to certain cities', 'warn'],
  ['Customer Support', 'Helpline, WhatsApp & AI chat', 'Unreliable or unresponsive', 'bad'],
  ['Return & Exchange', 'Easy 7-day return', 'Rarely accepted', 'bad'],
  ['Service Timings', 'Open all week (Mon–Sun, 10AM–9PM)', 'Limited hours, closed weekends', 'warn'],
  ['Branches', '18+ branches nationwide', 'Mostly single location store', 'bad'],
  ['Pricing Policy', 'Fixed Price & No Price Discrimination', 'Different pricing per customer', 'warn'],
];

const UPGRADE_PATHS = [
  { title: 'Performance Upgrade', desc: 'Air intakes, spark plugs, filters and engine additives', icon: Gauge, to: '/collections/Modifications' },
  { title: 'Paint Protection', desc: 'Maximus PPF price for your car model', icon: Shield, to: '/collections/Paint%20Protection%20Film' },
  { title: 'Interior Styling', desc: 'Steering covers, dashboard trims, organisers & curtains', icon: Sparkles, to: '/collections/Interior' },
  { title: 'LED Lighting', desc: 'Headlight and fog bulbs, DRLs and ambient lights', icon: Sun, to: '/collections/LED%20%26%20Lighting' },
  { title: 'Audio System', desc: 'Android panels, speakers, woofers and amplifiers', icon: Speaker, to: '/collections/Gadgets' },
  { title: 'Seat Covers', desc: 'Made-to-fit seat covers you can preview in 360°', icon: Armchair, to: '/collections/Interior' },
  { title: 'Body Kit', desc: 'Bumpers, spoilers, side skirts and conversion kits', icon: Car, to: '/collections/Modifications' },
  { title: 'Detailing Tools', desc: 'Shampoos, microfiber, polish and coatings', icon: Wrench, to: '/collections/Car%20Care' },
];

const GLOSSARY = [
  { term: 'PPF', def: 'Paint Protection Film — A transparent self-healing TPU film applied to vehicle surfaces to protect against scratches, chips, and environmental damage.' },
  { term: 'Detailing', def: 'A deep clean of your car inside and out: washing, removing swirl marks, polishing the paint and protecting it with wax, sealant or coating.' },
  { term: 'Ceramic Coating', def: 'A liquid polymer coating that bonds to paint, adds deep gloss and makes the car easier to wash for 1–3 years.' },
  { term: 'ABS', def: 'Acrylonitrile Butadiene Styrene: Strong, impact-resistant automotive plastic used for bumpers, grilles, trims, and conversion/facelift parts.' },
  { term: 'Conversion', def: 'Conversion Kit: A set of parts used to transform an older model’s appearance into a newer model look (bumper, grille, lights, trims).' },
  { term: 'PD', def: 'PD Fast Charging (Power Delivery): A USB-C fast-charging standard that charges smartphones rapidly in-car.' },
];

// Web Audio API horn tone previewer (no external audio files needed!)
function playHornPreview(tone = 'bmw') {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    const freqs =
      tone === 'bmw' ? [420, 520] : tone === 'mercedes' ? [380, 480] : [450, 560];
    const now = ctx.currentTime;
    freqs.forEach((f) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.55);
    });
  } catch {
    // Ignore autoplay errors
  }
}

export default function HomePage() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [trendingCat, setTrendingCat] = useState('ALL');
  const [fitMake, setFitMake] = useState('');
  const [fitModel, setFitModel] = useState('');
  const [fitYear, setFitYear] = useState('');

  // Interactive modals / widgets from screenshots
  const [ppfModal, setPpfModal] = useState(false);
  const [ppfCarSize, setPpfCarSize] = useState('Sedan');
  const [ppfTier, setPpfTier] = useState('Maximus Clear Gloss TPU (8.5 mil)');

  const [tintShade, setTintShade] = useState(35);
  const [seatAngle, setSeatAngle] = useState(0);
  const [seatColor, setSeatColor] = useState('#E7DEC8');

  useEffect(() => {
    api
      .get('/products?limit=40')
      .then((res) => setProducts(res.data.products || []))
      .catch(() => {});
  }, []);

  const trendingFiltered = products
    .filter((p) => (trendingCat === 'ALL' ? p.isTrending || p.isBestSeller : p.category === trendingCat))
    .slice(0, 4);

  const ledProducts = products.filter((p) => p.category === 'LED & Lighting').slice(0, 4);
  const rimProducts = products.filter((p) => p.category === 'Alloy Rims').slice(0, 4);
  const hornProducts = products.filter((p) => p.category === 'Horns').slice(0, 4);
  const bestSellers = products.filter((p) => p.isBestSeller).slice(0, 4);

  const handleFitSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (fitMake) params.set('make', fitMake);
    if (fitModel) params.set('model', fitModel);
    if (fitYear) params.set('year', fitYear);
    navigate(`/collections?${params.toString()}`);
  };

  const ppfEstimate = () => {
    const base = ppfCarSize === 'Hatchback' ? 115000 : ppfCarSize === 'Sedan' ? 145000 : 185000;
    const mult = ppfTier.includes('Matte') ? 1.15 : ppfTier.includes('Colored') ? 1.25 : 1;
    return Math.round(base * mult);
  };

  return (
    <div>
      {/* 1. Hero Banner */}
      <section className="relative bg-[#0F172A] overflow-hidden">
        <div className="max-w-7xl mx-auto relative">
          <img
            src="/images/hero-banner.svg"
            alt="DOOM Motors - Built to Do'ominate the Road"
            className="w-full h-[260px] sm:h-[380px] lg:h-[440px] object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/75 via-black/30 to-transparent flex items-center">
            <div className="px-6 sm:px-12 max-w-xl text-white">
              <span className="inline-block bg-[#D4AF37] text-black text-xs font-black uppercase px-3 py-1 rounded-full mb-3">
                18+ Branches Across Pakistan
              </span>
              <h1 className="text-3xl sm:text-5xl font-black italic tracking-tight leading-tight">
                BUILT TO <span className="text-[#D4AF37]">DO&apos;OMINATE</span> THE ROAD
              </h1>
              <p className="mt-3 text-sm sm:text-base text-neutral-200">
                25,000+ genuine car accessories, Maximus LEDs, alloy rims, and dedicated 1-day PPF &amp; Detailing studios.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  to="/collections"
                  className="bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold text-sm px-6 py-3 rounded-full transition"
                >
                  Shop All Products
                </Link>
                <Link
                  to="/store-locator"
                  className="bg-white/15 hover:bg-white/25 backdrop-blur text-white font-bold text-sm px-6 py-3 rounded-full border border-white/30 transition"
                >
                  Find Nearest Branch
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="bg-[#111111] text-white text-center py-2 text-xs font-semibold tracking-wide">
          Lahore • Sialkot • Faisalabad • Multan • Rawalpindi
        </div>
      </section>

      {/* 2. Orange PPF Price CTA Banner */}
      <section className="ppf-gradient text-white py-12 px-4 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-2xl sm:text-4xl font-black">What&apos;s the PPF Price for Your Car?</h2>
          <p className="mt-2 text-sm text-orange-100">Free instant Maximus PPF estimate for your car model</p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button
              onClick={() => setPpfModal(true)}
              className="bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold text-sm px-7 py-3 rounded-full shadow-lg transition"
            >
              Check Your Car&apos;s PPF Price
            </button>
            <Link
              to="/collections/Paint%20Protection%20Film"
              className="bg-white hover:bg-neutral-100 text-black font-bold text-sm px-7 py-3 rounded-full shadow transition"
            >
              Which PPF is best for you?
            </Link>
          </div>
          <p className="mt-3 text-xs text-orange-100">The price you see for your car is the price you pay at the studio</p>
        </div>
      </section>

      {/* 3. Yellow Vehicle Fitment Finder */}
      <section className="bg-[#D4AF37] py-8 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h3 className="inline-block bg-[#D4AF37] border-2 border-black px-5 py-1.5 text-lg sm:text-2xl font-black uppercase tracking-tight">
            FIND PRODUCTS THAT FIT YOUR CAR
          </h3>
          <form onSubmit={handleFitSearch} className="mt-5 grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={fitMake}
              onChange={(e) => setFitMake(e.target.value)}
              className="rounded-lg bg-white px-4 py-3 text-sm font-semibold border border-black/15"
            >
              <option value="">Select Make (All)</option>
              <option value="Toyota">Toyota</option>
              <option value="Honda">Honda</option>
              <option value="Suzuki">Suzuki</option>
              <option value="BYD">BYD</option>
              <option value="Jaecoo">Jaecoo</option>
              <option value="Deepal">Deepal</option>
            </select>
            <input
              type="text"
              value={fitModel}
              onChange={(e) => setFitModel(e.target.value)}
              placeholder="Model (e.g. Corolla, Shark 6)"
              className="rounded-lg bg-white px-4 py-3 text-sm border border-black/15"
            />
            <input
              type="number"
              value={fitYear}
              onChange={(e) => setFitYear(e.target.value)}
              placeholder="Year (e.g. 2025)"
              className="rounded-lg bg-white px-4 py-3 text-sm border border-black/15"
            />
            <button
              type="submit"
              className="bg-[#111111] hover:bg-neutral-800 text-[#D4AF37] font-extrabold text-sm rounded-lg py-3 px-6 transition"
            >
              Find Fitting Parts
            </button>
          </form>
        </div>
      </section>

      {/* 4. Trust Banner & Top Category Grid */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 pt-10">
        <div className="bg-slate-100 border border-emerald-900/25 rounded-2xl p-6 sm:p-8 text-center">
          <h2 className="text-xl sm:text-2xl font-black text-neutral-900">Why Customers Trust DOOM Motors</h2>
          <p className="text-xs sm:text-sm text-neutral-600 mt-2 max-w-2xl mx-auto">
            We&apos;ve been selling car accessories since 2010. Our prices are the same online and in store, and if a product doesn&apos;t fit or work, bring it back within 7 days.
          </p>
          <Link
            to="/store-locator"
            className="inline-flex items-center gap-2 mt-4 bg-[#064E3B] hover:bg-emerald-800 text-white text-xs font-bold px-6 py-2.5 rounded-full transition"
          >
            View Our Transparency &amp; 18+ Branches
          </Link>
        </div>

        <div className="mt-12 text-center">
          <h2 className="text-xl sm:text-2xl font-black tracking-tight uppercase">TOP CATEGORY</h2>
          <p className="text-xs text-neutral-500 mt-1">Most Viewed Categories with Affordable Prices</p>
        </div>

        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {TOP_CATEGORIES.map((cat, idx) => (
            <Link
              key={idx}
              to={`/collections/${encodeURIComponent(cat.name)}`}
              className="group text-center"
            >
              <div className={`${cat.bg} aspect-square rounded-xl overflow-hidden p-3 flex items-center justify-center group-hover:shadow-md transition`}>
                <img src={cat.img} alt={cat.label || cat.name} className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition" />
              </div>
              <p className="mt-2 text-xs font-bold text-neutral-800 group-hover:text-emerald-900">
                {cat.label || cat.name}
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* 5. #TOP TRENDING */}
      <section className="mt-14">
        <div className="trending-gradient py-8 text-center text-white">
          <h2 className="text-2xl sm:text-4xl font-black tracking-tight">#TOP TRENDING</h2>
        </div>
        <div className="max-w-7xl mx-auto px-4 lg:px-8 pt-6">
          <div className="flex flex-wrap justify-center gap-2 mb-6">
            {['ALL', 'LED & Lighting', 'Exterior', 'Interior', 'Car Care', 'Modifications', 'Gadgets'].map((tab) => (
              <button
                key={tab}
                onClick={() => setTrendingCat(tab)}
                className={`px-4 py-1.5 rounded-full text-xs font-bold border transition ${
                  trendingCat === tab
                    ? 'bg-[#064E3B] text-white border-[#064E3B]'
                    : 'bg-white text-neutral-700 border-neutral-300 hover:border-black'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {trendingFiltered.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </div>
      </section>

      {/* 6. DEAL ZONE 4 Circles */}
      <section className="max-w-5xl mx-auto px-4 lg:px-8 mt-14 text-center">
        <h2 className="text-xl font-black uppercase tracking-wide">DEAL ZONE</h2>
        <p className="text-xs text-neutral-500 mt-1">Find Discounts by Quick Price Filters</p>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-6 place-items-center">
          {[
            { top: 'HALF PRICE', bottom: 'STORE', bg: 'bg-[#FF5B5B]', tag: 'half-price' },
            { top: 'MIN.', bottom: '60% OFF', bg: 'bg-[#FFE0D2]', tag: '60-off' },
            { top: 'MIN.', bottom: 'RS.999', bg: 'bg-[#FFD54F]', tag: 'under-999' },
            { top: 'UNDER', bottom: 'Rs.799', bg: 'bg-[#FF9F43]', tag: 'under-799' },
          ].map((d) => (
            <Link
              key={d.tag}
              to={`/collections?dealTag=${d.tag}`}
              className={`${d.bg} w-36 h-36 sm:w-44 sm:h-44 rounded-full flex flex-col items-center justify-center shadow-md hover:scale-105 transition p-4`}
            >
              <span className="text-xs font-extrabold uppercase text-neutral-900">{d.top}</span>
              <span className="text-xl sm:text-2xl font-black text-neutral-900 mt-0.5">{d.bottom}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. Interactive 360° Seat Cover Preview */}
      <section className="mt-14 bg-[#0B0B0D] text-white py-12 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto grid md:grid-cols-2 gap-8 items-center">
          <div>
            <p className="text-xs font-bold tracking-widest uppercase text-red-500">INTERACTIVE 360° VIEW</p>
            <h2 className="text-3xl sm:text-5xl font-black mt-2 leading-tight">
              SEE YOUR SEAT COVER IN 360°
            </h2>
            <p className="text-sm text-neutral-400 mt-3 max-w-md">
              Choose your color finish, rotate the angle, and preview custom leatherette diamond-stitch seat covers before ordering.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {[
                { name: 'Beige', hex: '#E7DEC8' },
                { name: 'Jet Black', hex: '#262626' },
                { name: 'Tan Brown', hex: '#9A5B32' },
                { name: 'Crimson Red', hex: '#991B1B' },
              ].map((c) => (
                <button
                  key={c.name}
                  onClick={() => setSeatColor(c.hex)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold border ${
                    seatColor === c.hex ? 'border-[#D4AF37] bg-white/10' : 'border-neutral-700'
                  }`}
                >
                  <span className="w-3.5 h-3.5 rounded-full border border-white/40" style={{ background: c.hex }} />
                  {c.name}
                </button>
              ))}
            </div>
            <div className="mt-5 flex items-center gap-4">
              <Link
                to="/collections/Interior"
                className="bg-[#064E3B] hover:bg-emerald-800 border border-[#D4AF37]/40 text-white text-xs font-extrabold px-6 py-3 rounded-lg inline-flex items-center gap-2"
              >
                SHOP SEAT COVERS <ArrowRight className="w-4 h-4" />
              </Link>
              <span className="text-[11px] tracking-widest text-neutral-400">DRAG • ROTATE • CHOOSE</span>
            </div>
          </div>

          <div className="bg-neutral-900/80 border border-neutral-800 rounded-2xl p-6 text-center">
            <div className="h-56 flex items-center justify-center">
              <div
                style={{
                  transform: `perspective(600px) rotateY(${seatAngle}deg)`,
                  background: seatColor,
                }}
                className="w-36 h-48 rounded-t-3xl rounded-b-xl shadow-2xl border-4 border-black/40 transition-transform duration-150 flex flex-col items-center justify-between py-4"
              >
                <div className="w-20 h-8 rounded-full bg-black/15 border border-black/20" />
                <div className="w-24 h-24 rounded-lg border-2 border-dashed border-black/25 flex items-center justify-center text-[10px] font-black text-black/60">
                  MAXIMUS 360°
                </div>
                <div className="w-28 h-6 rounded bg-black/20" />
              </div>
            </div>
            <div className="mt-4 flex items-center justify-center gap-3">
              <RotateCw className="w-4 h-4 text-[#D4AF37]" />
              <input
                type="range"
                min="-65"
                max="65"
                value={seatAngle}
                onChange={(e) => setSeatAngle(Number(e.target.value))}
                className="w-48 accent-[#D4AF37]"
              />
              <span className="text-xs font-mono text-neutral-400">{seatAngle}°</span>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Maximus Window Film Tints Visualizer */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 mt-14">
        <div className="bg-[#111111] text-white rounded-3xl overflow-hidden grid md:grid-cols-2 items-center">
          <div className="p-8 sm:p-10">
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#D4AF37]">
              MAXIMUS WINDOW FILM TINTS
            </p>
            <h2 className="text-2xl sm:text-4xl font-black mt-2 leading-tight">
              PREVIEW YOUR CAR TINT <span className="text-[#D4AF37]">BEFORE INSTALLATION</span>
            </h2>
            <p className="text-xs sm:text-sm text-neutral-400 mt-3">
              Compare nano-ceramic heat-rejection tint shades before booking your studio slot.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[5, 20, 35, 50, 70].map((s) => (
                <button
                  key={s}
                  onClick={() => setTintShade(s)}
                  className={`px-4 py-2 rounded-full text-xs font-extrabold border transition ${
                    tintShade === s
                      ? 'bg-[#D4AF37] text-black border-[#D4AF37]'
                      : 'border-neutral-700 text-neutral-300 hover:border-white'
                  }`}
                >
                  {s}% VLT
                </button>
              ))}
            </div>
            <Link
              to="/contact?type=PPF+Quote"
              className="inline-flex items-center gap-2 mt-6 bg-[#D4AF37] text-black font-extrabold text-xs px-6 py-3 rounded-full"
            >
              Book Tint Installation <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="relative h-64 sm:h-80 bg-gradient-to-br from-[#0B0D0C] via-[#064E3B] to-slate-800 flex items-center justify-center overflow-hidden">
            <div
              className="absolute inset-0 transition-all duration-300"
              style={{ backgroundColor: `rgba(0, 0, 0, ${(100 - tintShade) / 105})` }}
            />
            <div className="relative z-10 text-center bg-black/55 backdrop-blur px-6 py-4 rounded-2xl border border-white/20">
              <p className="text-3xl font-black text-[#D4AF37]">{tintShade}% VLT</p>
              <p className="text-xs text-neutral-200 mt-1">
                {tintShade <= 20 ? 'Maximum Privacy & Heat Rejection' : tintShade <= 35 ? 'Balanced Day/Night Clarity' : 'Crystal Clear UV Protection'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 9. Test Your Horn Before You Buy */}
      {hornProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 lg:px-8 mt-14">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black">Test Your Horn Before You Buy</h2>
            <p className="text-xs text-neutral-500 mt-1">Tap play to hear each horn tone, then open the product to order</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {hornProducts.map((h) => (
              <div key={h._id} className="bg-slate-100/70 border border-neutral-200 rounded-2xl p-4 flex flex-col">
                <Link to={`/products/${h.slug}`} className="block aspect-square rounded-xl overflow-hidden bg-neutral-100">
                  <img src={h.images?.[0]} alt={h.title} className="w-full h-full object-cover" />
                </Link>
                <Link to={`/products/${h.slug}`} className="mt-3 text-sm font-bold text-center hover:text-emerald-900">
                  {h.title}
                </Link>
                <p className="text-center text-xs font-extrabold text-neutral-700 mt-1">
                  Rs.{Number(h.price).toLocaleString()}
                </p>
                <button
                  onClick={() => playHornPreview(h.hornTone || 'bmw')}
                  className="mt-3 w-full bg-[#111111] hover:bg-neutral-800 text-white text-xs font-bold py-2.5 rounded-full flex items-center justify-center gap-2 transition"
                >
                  <Volume2 className="w-4 h-4 text-[#D4AF37]" /> Play Sound
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 10. Brightest LED Lights & Alloy Rims & Best Sellers */}
      {[
        { title: 'Brightest LED Lights For Car', sub: 'Highest Lumens | Compatible with All Head lamps and Fog lamps', list: ledProducts, link: '/collections/LED%20%26%20Lighting' },
        { title: 'Alloy Rims', sub: 'OEM Style Car Alloy Rims & Wheels', list: rimProducts, link: '/collections/Alloy%20Rims' },
        { title: 'BEST SELLERS', sub: 'Our most-ordered products in the last 90 days', list: bestSellers, link: '/collections?bestSeller=true' },
      ].map(
        (sec) =>
          sec.list.length > 0 && (
            <section key={sec.title} className="max-w-7xl mx-auto px-4 lg:px-8 mt-14">
              <div className="text-center mb-6">
                <h2 className="text-xl sm:text-2xl font-black">{sec.title}</h2>
                <p className="text-xs text-neutral-500 mt-1">{sec.sub}</p>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {sec.list.map((p) => (
                  <ProductCard key={p._id} product={p} />
                ))}
              </div>
              <div className="text-center mt-6">
                <Link
                  to={sec.link}
                  className="inline-block bg-[#111111] hover:bg-neutral-800 text-white text-xs font-bold px-8 py-2.5 rounded-full"
                >
                  View All
                </Link>
              </div>
            </section>
          )
      )}

      {/* 11. DOOM Motors vs Other Shops Table */}
      <section className="max-w-5xl mx-auto px-4 lg:px-8 mt-16">
        <h2 className="text-center text-xl sm:text-2xl font-black mb-6">
          DOOM Motors vs Other Shops in Market
        </h2>
        <div className="overflow-x-auto border border-neutral-200 rounded-xl">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 font-bold">
              <tr>
                <th className="p-3.5">Features</th>
                <th className="p-3.5 text-center">DOOM Motors</th>
                <th className="p-3.5 text-center">Other Shops</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {COMPARISON_ROWS.map(([feat, ours, theirs, type]) => (
                <tr key={feat} className="hover:bg-neutral-50/60">
                  <td className="p-3.5 font-bold text-neutral-900">{feat}</td>
                  <td className="p-3.5">
                    <span className="inline-flex items-center gap-1.5 text-emerald-700 font-medium">
                      <CheckCircle2 className="w-4 h-4 shrink-0" /> {ours}
                    </span>
                  </td>
                  <td className="p-3.5">
                    <span className={`inline-flex items-center gap-1.5 ${type === 'bad' ? 'text-red-600' : 'text-emerald-900'}`}>
                      {type === 'bad' ? <XCircle className="w-4 h-4 shrink-0" /> : <AlertTriangle className="w-4 h-4 shrink-0" />}
                      {theirs}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 12. Top Upgrade Paths */}
      <section className="max-w-7xl mx-auto px-4 lg:px-8 mt-16">
        <div className="text-center mb-8">
          <h2 className="text-2xl font-black">Top Upgrade Paths</h2>
          <p className="text-xs text-neutral-500 mt-1">Popular upgrades, sorted by what you want to change</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {UPGRADE_PATHS.map((u) => {
            const Icon = u.icon;
            return (
              <div key={u.title} className="border border-neutral-200 rounded-2xl p-6 text-center hover:shadow-md transition flex flex-col items-center">
                <div className="w-12 h-12 rounded-full bg-emerald-950/10 text-emerald-900 flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-extrabold text-sm">{u.title}</h3>
                <p className="text-xs text-neutral-500 mt-2 flex-1">{u.desc}</p>
                <Link
                  to={u.to}
                  className="mt-5 bg-[#111111] hover:bg-neutral-800 text-white text-xs font-bold px-5 py-2 rounded-md"
                >
                  Learn More →
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* 13. Automotive Glossary */}
      <section className="max-w-5xl mx-auto px-4 lg:px-8 mt-16">
        <div className="text-center mb-6">
          <h2 className="text-2xl font-black">Automotive Glossary</h2>
          <p className="text-xs text-neutral-500 mt-1">Essential automotive terms and definitions</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {GLOSSARY.map((g) => (
            <div key={g.term} className="border border-neutral-200 rounded-xl p-5">
              <h3 className="font-extrabold text-sm text-emerald-900">{g.term}</h3>
              <p className="text-xs text-neutral-600 mt-1.5 leading-relaxed">{g.def}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Call CTA Banner */}
      <section className="max-w-5xl mx-auto px-4 lg:px-8 mt-14 text-center">
        <p className="text-sm font-extrabold">Pakistan&apos;s Largest Car Accessories &amp; PPF Store</p>
        <p className="text-xs text-neutral-500">18+ Branches Nationwide</p>
        <a
          href="tel:03344424882"
          className="inline-flex items-center gap-2 mt-3 bg-[#064E3B] hover:bg-emerald-800 text-white text-xs font-extrabold px-6 py-3 rounded-lg"
        >
          <Phone className="w-4 h-4" /> Call Now: 0334-4424882
        </a>
      </section>

      {/* PPF Calculator Modal */}
      {ppfModal && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 relative shadow-2xl">
            <button onClick={() => setPpfModal(false)} className="absolute top-4 right-4 text-neutral-400 hover:text-black">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-xl font-black">Maximus PPF Price Calculator</h3>
            <p className="text-xs text-neutral-500 mt-1">Full car installed in 1 day with 10-day aftercare check-up</p>

            <div className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-bold block mb-1">Vehicle Body Type</label>
                <select
                  value={ppfCarSize}
                  onChange={(e) => setPpfCarSize(e.target.value)}
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2.5 text-sm"
                >
                  <option value="Hatchback">Hatchback (Alto, Swift, Cultus)</option>
                  <option value="Sedan">Sedan (Corolla, Civic, Yaris, City)</option>
                  <option value="SUV">SUV / Pickup (Fortuner, Hilux, BYD Shark 6, Sportage)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Maximus Film Package</label>
                <select
                  value={ppfTier}
                  onChange={(e) => setPpfTier(e.target.value)}
                  className="w-full border border-neutral-300 rounded-lg px-3 py-2.5 text-sm"
                >
                  <option>Maximus Clear Gloss TPU (8.5 mil)</option>
                  <option>Maximus Stealth Matte TPU (8.5 mil)</option>
                  <option>Maximus Colored TPU PPF</option>
                </select>
              </div>

              <div className="bg-slate-100 border border-emerald-900/25 rounded-xl p-4 text-center">
                <p className="text-xs text-neutral-600">Estimated Studio Package Price</p>
                <p className="text-3xl font-black text-neutral-900 mt-1">
                  PKR Rs. {ppfEstimate().toLocaleString()}
                </p>
                <p className="text-[11px] text-neutral-500 mt-1">Includes full-body coverage + aftercare kit</p>
              </div>

              <Link
                to="/contact?type=PPF+Quote"
                onClick={() => setPpfModal(false)}
                className="block w-full text-center bg-[#111111] text-[#D4AF37] font-extrabold text-sm py-3 rounded-xl"
              >
                Book Studio Slot →
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
