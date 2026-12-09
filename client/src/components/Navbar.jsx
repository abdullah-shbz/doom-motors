import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  User,
  Heart,
  ShoppingBag,
  X,
  Shield,
  Menu,
  Bell,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

const MEGA_MENUS = {
  'LED & LIGHTING': {
    category: 'LED & Lighting',
    columns: [
      ['Backlights/Backlamps', 'Dome/Roof SMD & LED', 'Flexible DRL Switchbacks', 'HID & LED Bulbs', 'Interior LED Lights', 'LED Bar Lights', 'Third Brake Lamps'],
      ['Bumper Fog Lamps', 'EL Glow Wires', 'Fog Lamp DRL Covers', 'Jeep Lights', 'LED & Rubber Sill Plates', 'LED Logos', 'Strip Lights'],
      ['Day Time Running Lights', 'Flasher Lights', 'Headlights/Headlamps', 'LED & SMD Lights', 'Parking SMD & LED', 'Switch & Buttons', 'Fog Lamp Projector'],
    ],
  },
  EXTERIOR: {
    category: 'Exterior',
    columns: [
      ['Air Flows', 'Bumper Protectors', 'Chrome & Carbon Trims', 'Door Mouldings', 'Monograms & Emblems', 'Stickers'],
      ['Air Press & Sunvisors', 'Chrome Handle Covers', 'Fender Clips & Washers', 'Mud Flaps & Guards', 'Window Chrome Weather Strips'],
      ['Antenna', 'Door Guards', 'License Number Plates & Frames', 'Number Plate Tilter', 'Side Mirrors'],
    ],
  },
  INTERIOR: {
    category: 'Interior',
    columns: [
      ['Anti-Skid Dashboard Mats', 'Back & Neck Care Cushions', 'Console Box', 'Dashboard Carpet', 'Gear & Hand Brake Covers', 'Seat Covers', 'Sun Shades'],
      ['Arm Rests & Cushions', 'Car Organisers', 'Cup Drink Holders', 'Custom Retractable Curtains', 'Gear Shift Knobs', 'Seat Gap Filler', 'Tissue Box'],
      ['Ashtray', 'Hangings', 'Interior Protection Gadgets', 'Seat Belts & Accessories', 'Steering Wheel Covers', 'TPE Floor Mats'],
    ],
  },
  'CAR CARE': {
    category: 'Car Care',
    columns: [
      ['Polishing & Wax', 'Scratch Removers', 'Microfiber Towels', 'Car Shampoos'],
      ['Interior & Trim Care', 'Radiator Coolants', 'Ceramic Sprays', 'Detailing Kits'],
    ],
  },
  MODIFICATIONS: {
    category: 'Modifications',
    columns: [
      ['Bull Bars', 'Roll Bars', 'Body Kits & Conversion Kits', 'Spoilers & Diffusers'],
      ['Front Grilles', 'Off-Road Bumpers', 'Exhaust Tips', 'Alloy Rims'],
    ],
  },
  GADGETS: {
    category: 'Gadgets',
    columns: [
      ['Car DVR & Cameras', 'Diagnostics & Maintenance', 'Heating Cups & Kettles', 'Tire Air Compressor Inflators'],
      ['Cruise Control Kit', 'Emergency Kits & Tools', 'Jump Starters', 'Smart Watches & Headphones'],
      ['Blind Spot Mirrors', 'Car Clocks & Watches', 'Power Inverters & Tools', 'Vacuum Cleaner'],
    ],
  },
  'PAINT PROTECTION FILM': {
    category: 'Paint Protection Film',
    columns: [
      ['Car Window Tints', 'Clear Paint Protection Film', 'Colored Paint Protection Film', 'Car Vinyl Wrap', 'Lens Tint Paper', 'Interior Paint Protection Film'],
    ],
  },
  MORE: {
    category: 'ALL',
    columns: [
      ['Alloy Rims', 'Horns & Sirens', 'Car Batteries', 'Car Fridge', 'Top Covers', 'Wiper Blades'],
      ['TPE Floor Mats', 'Floor Mats 7D', 'Trunk Mat 5D TPE', 'Cold Air Intake', 'Spark Plugs & Filters'],
    ],
  },
};

export default function Navbar() {
  const { user } = useAuth();
  const { itemCount, setDrawerOpen } = useCart();
  const navigate = useNavigate();

  const [showPromo, setShowPromo] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenu, setActiveMenu] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSearch = (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/collections?search=${encodeURIComponent(searchQuery.trim())}`);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 shadow-sm">
      {/* Top Promo Strip */}
      {showPromo && (
        <div className="bg-[#111111] text-white text-xs py-2 px-4 flex items-center justify-center relative">
          <a
            href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '923111222357'}`}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-2 font-medium hover:text-[#D4AF37] transition"
          >
            <Bell className="w-3.5 h-3.5 text-[#D4AF37]" />
            <span>Join WhatsApp for Daily Deals &amp; New Products</span>
          </a>
          <button
            onClick={() => setShowPromo(false)}
            aria-label="Close announcement"
            className="absolute right-3 text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Signature Yellow Main Bar */}
      <div className="bg-gradient-to-r from-[#0B0D0C] via-[#064E3B] to-[#0B0D0C] border-b border-[#D4AF37]/40 px-4 lg:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Mobile menu toggle */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="lg:hidden p-1.5 rounded bg-white/10 text-slate-200"
            aria-label="Menu"
          >
            <Menu className="w-5 h-5" />
          </button>

          {/* Brand Logo */}
          <Link to="/" className="flex items-center shrink-0">
            <span className="font-black italic tracking-tight text-xl sm:text-2xl text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.85)] [-webkit-text-stroke:1px_#111]">
              DOOM MOTORS
            </span>
            <span className="ml-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#D4AF37] text-[#0B0D0C] text-xs font-black italic">
              PK
            </span>
          </Link>

          {/* Center Search Bar */}
          <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-xl">
            <div className="relative w-full">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search for products (e.g. Corolla LED, Door Guard, BYD Shark 6)..."
                className="w-full rounded-full bg-white py-2.5 pl-5 pr-12 text-sm text-neutral-800 placeholder-neutral-400 shadow-inner focus:outline-none focus:ring-2 focus:ring-black"
              />
              <button
                type="submit"
                aria-label="Search"
                className="absolute right-2 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-neutral-600 hover:text-black"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* Right Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4 text-slate-200">
            {user?.role === 'admin' && (
              <Link
                to="/admin"
                className="hidden sm:inline-flex items-center gap-1.5 bg-[#111111] text-[#D4AF37] text-xs font-bold px-3 py-1.5 rounded-full hover:bg-neutral-800 transition"
              >
                <Shield className="w-3.5 h-3.5" />
                Admin
              </Link>
            )}

            <Link
              to={user ? '/account' : '/login'}
              title={user ? `Account (${user.name})` : 'Sign In'}
              className="flex items-center gap-1.5 hover:opacity-80 transition"
            >
              <User className="w-5 h-5" />
              <span className="hidden xl:inline text-xs font-bold">
                {user ? user.name.split(' ')[0] : 'Sign In'}
              </span>
            </Link>

            <Link
              to={user ? '/account?tab=wishlist' : '/login'}
              title="Wishlist"
              className="relative hover:opacity-80 transition"
            >
              <Heart className="w-5 h-5" />
              <span className="absolute -top-2 -right-2 bg-[#111111] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {user?.wishlist?.length || 0}
              </span>
            </Link>

            <button
              onClick={() => setDrawerOpen(true)}
              title="Shopping Cart"
              className="relative hover:opacity-80 transition"
            >
              <ShoppingBag className="w-5 h-5" />
              <span className="absolute -top-2 -right-2 bg-[#111111] text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
                {itemCount}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Black Category Bar with Mega-Menus */}
      <nav
        className="hidden lg:block bg-[#111111] text-white relative"
        onMouseLeave={() => setActiveMenu(null)}
      >
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-center gap-6 text-xs font-bold tracking-wide">
          {Object.keys(MEGA_MENUS).map((label) => (
            <button
              key={label}
              onMouseEnter={() => setActiveMenu(label)}
              onClick={() => {
                const cat = MEGA_MENUS[label].category;
                navigate(cat === 'ALL' ? '/collections' : `/collections/${encodeURIComponent(cat)}`);
                setActiveMenu(null);
              }}
              className={`py-3 transition ${
                activeMenu === label ? 'text-[#D4AF37]' : 'hover:text-[#D4AF37]'
              }`}
            >
              {label}
            </button>
          ))}
          <Link
            to="/collections?flashSale=true"
            className="py-3 text-[#EF4444] hover:text-red-400 transition font-extrabold"
          >
            SALE
          </Link>
          <Link
            to="/store-locator"
            className="py-3 text-[#D4AF37] hover:text-[#D4AF37] transition"
          >
            BRANCHES
          </Link>
        </div>

        {/* Mega Menu Dropdown */}
        {activeMenu && MEGA_MENUS[activeMenu] && (
          <div className="absolute left-0 right-0 bg-white text-neutral-800 shadow-2xl border-t border-neutral-200 z-50">
            <div className="max-w-6xl mx-auto px-8 py-6 grid grid-cols-3 gap-8">
              {MEGA_MENUS[activeMenu].columns.map((col, idx) => (
                <ul key={idx} className="space-y-2.5 text-sm">
                  {col.map((sub) => (
                    <li key={sub}>
                      <Link
                        to={`/collections/${encodeURIComponent(MEGA_MENUS[activeMenu].category)}?search=${encodeURIComponent(sub.split(' ')[0])}`}
                        onClick={() => setActiveMenu(null)}
                        className="hover:text-[#D4AF37] hover:font-semibold transition block"
                      >
                        {sub}
                      </Link>
                    </li>
                  ))}
                </ul>
              ))}
            </div>
          </div>
        )}
      </nav>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden bg-[#111111] text-white px-4 py-4 space-y-3 border-t border-neutral-800">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="flex-1 rounded-lg px-3 py-2 text-sm text-black"
            />
            <button type="submit" className="bg-[#D4AF37] text-black px-4 py-2 rounded-lg font-bold text-sm">
              Go
            </button>
          </form>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            {Object.entries(MEGA_MENUS).map(([label, cfg]) => (
              <Link
                key={label}
                to={cfg.category === 'ALL' ? '/collections' : `/collections/${encodeURIComponent(cfg.category)}`}
                onClick={() => setMobileMenuOpen(false)}
                className="py-2 px-3 rounded bg-neutral-900 hover:bg-neutral-800"
              >
                {label}
              </Link>
            ))}
            <Link to="/store-locator" onClick={() => setMobileMenuOpen(false)} className="py-2 px-3 rounded bg-neutral-900 text-[#D4AF37]">
              STORE LOCATOR
            </Link>
            <Link to="/track-order" onClick={() => setMobileMenuOpen(false)} className="py-2 px-3 rounded bg-neutral-900">
              TRACK ORDER
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
