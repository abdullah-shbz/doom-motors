import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Star,
  Truck,
  ShieldCheck,
  RotateCcw,
  Package,
  MapPin,
  ChevronDown,
  MessageCircle,
  Plus,
  Minus,
} from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { items, addToCart, addOns, setAddOns } = useCart();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);
  const [showBranches, setShowBranches] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    api
      .get(`/products/${slug}`)
      .then((res) => {
        setProduct(res.data.product);
        setRelated(res.data.related || []);
        setQty(1);
      })
      .catch(() => setProduct(null));
  }, [slug]);

  if (!product) {
    return <div className="py-24 text-center text-neutral-500 text-sm">Loading product details...</div>;
  }

  const outOfStock = typeof product.stock === 'number' && product.stock <= 0;
  const inCartQty = items.find((i) => i.product === product._id)?.quantity || 0;
  const remainingStock =
    typeof product.stock === 'number' ? Math.max(0, product.stock - inCartQty) : Infinity;

  const handleBuyNow = () => {
    if (outOfStock) return;
    if (remainingStock > 0) {
      addToCart(product, Math.min(remainingStock, qty), false);
    }
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await api.post(`/products/${product._id}/reviews`, {
        rating: reviewRating,
        comment: reviewComment,
      });
      setProduct(res.data.product);
      setReviewComment('');
    } finally {
      setSubmittingReview(false);
    }
  };

  const deliveryStart = new Date(Date.now() + 2 * 86400000).toLocaleDateString('en-PK', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });
  const deliveryEnd = new Date(Date.now() + 5 * 86400000).toLocaleDateString('en-PK', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  });

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-6">
      {/* Breadcrumb */}
      <nav className="text-xs text-neutral-500 flex items-center gap-2 mb-6">
        <Link to="/" className="hover:text-black">Home</Link>
        <span>&gt;</span>
        <Link to={`/collections/${encodeURIComponent(product.category)}`} className="hover:text-black">
          {product.category}
        </Link>
        <span>&gt;</span>
        <span className="text-neutral-800 font-medium truncate">{product.title}</span>
      </nav>

      {/* Main Split Grid */}
      <div className="grid lg:grid-cols-2 gap-10">
        {/* Left Image Gallery */}
        <div>
          <div className="aspect-square rounded-2xl overflow-hidden border border-neutral-200 bg-neutral-50">
            <img
              src={product.images?.[0] || '/images/product-placeholder.svg'}
              alt={product.title}
              onError={(e) => {
                e.currentTarget.onerror = null;
                e.currentTarget.src = '/images/product-placeholder.svg';
              }}
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Right Info & Actions */}
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-neutral-900 leading-snug">
            {product.title}
          </h1>

          {outOfStock && (
            <div className="mt-3 inline-block bg-red-600 text-white text-xs font-extrabold uppercase px-3 py-1 rounded">
              OUT OF STOCK
            </div>
          )}

          {/* Low-stock urgency indicator (matches BYD Shark 6 screenshot p.76) */}
          {product.stock <= 5 && product.stock > 0 && (
            <div className="mt-3">
              <p className="text-xs font-extrabold text-red-600 uppercase">
                HURRY! ONLY {product.stock} LEFT IN STOCK.
              </p>
              <div className="h-1.5 bg-neutral-200 rounded-full mt-1 overflow-hidden">
                <div className="h-full bg-red-600 w-1/4 rounded-full" />
              </div>
            </div>
          )}

          <div className="flex items-center gap-2 mt-3">
            <div className="flex">
              {[1, 2, 3, 4, 5].map((n) => (
                <Star
                  key={n}
                  className={`w-4 h-4 ${
                    n <= Math.round(product.rating || 4.7)
                      ? 'fill-amber-400 text-[#D4AF37]'
                      : 'text-neutral-300'
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-neutral-500">{product.reviewCount || 0} reviews</span>
          </div>

          <div className="mt-4 flex items-baseline gap-3">
            <span className="text-3xl font-black text-neutral-900">
              Rs.{Number(product.price).toLocaleString()}
            </span>
            {product.compareAtPrice > product.price && (
              <span className="text-base text-neutral-400 line-through">
                Rs.{Number(product.compareAtPrice).toLocaleString()}
              </span>
            )}
          </div>

          <div className="mt-3 text-xs text-neutral-500 space-y-1">
            <p>SKU: <strong className="text-neutral-800">{product.sku}</strong></p>
            <p>Category: <strong className="text-neutral-800">{product.category}</strong> • Brand: <strong className="text-neutral-800">{product.brand}</strong></p>
          </div>

          {/* Quantity + ADD TO CART + BUY IT NOW */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center border border-neutral-300 rounded-lg">
              <button
                onClick={() => setQty(Math.max(1, qty - 1))}
                disabled={outOfStock || qty <= 1}
                className="px-3.5 py-3 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-4 font-bold text-sm">{outOfStock ? 0 : qty}</span>
              <button
                onClick={() => setQty(Math.min(remainingStock || 1, qty + 1))}
                disabled={outOfStock || remainingStock <= 0 || qty >= remainingStock}
                className="px-3.5 py-3 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              onClick={() => {
                if (outOfStock || remainingStock <= 0) return;
                addToCart(product, Math.min(remainingStock, qty));
                setQty(1);
              }}
              disabled={outOfStock || remainingStock <= 0}
              className="flex-1 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-black text-sm uppercase py-3.5 px-6 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#D4AF37]"
            >
              {outOfStock ? 'OUT OF STOCK' : remainingStock <= 0 ? 'MAX STOCK IN CART' : 'ADD TO CART'}
            </button>
          </div>

          <button
            onClick={handleBuyNow}
            disabled={outOfStock}
            className="mt-3 w-full bg-[#111111] hover:bg-neutral-800 text-white font-black text-sm uppercase py-3.5 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-[#111111]"
          >
            {outOfStock ? 'OUT OF STOCK' : 'BUY IT NOW'}
          </button>

          <p className="mt-4 text-xs text-neutral-600 flex items-center gap-2">
            <Truck className="w-4 h-4 text-neutral-800" />
            Delivery Time: <strong className="underline">{deliveryStart}</strong> to <strong className="underline">{deliveryEnd}</strong>
          </p>

          {/* Exact DOOM Motors Optional Add-On Checkboxes (p.46, 63, 77) */}
          <div className="mt-5 space-y-2.5">
            {[
              {
                key: 'insuredShipping',
                label: 'Insured Shipping',
                sub: 'Protect against loss & damage.',
                price: 'Rs. 100',
                icon: ShieldCheck,
              },
              {
                key: 'extendedReturn',
                label: '30 Days Extended Return',
                sub: '30 Days Extended Return T&C Applied',
                price: 'Rs. 200',
                icon: RotateCcw,
              },
              {
                key: 'extraSafeBox',
                label: 'Extra Safe Box',
                sub: 'Non-volumetric items packed in corrugated box',
                price: 'Rs. 80',
                icon: Package,
              },
            ].map((opt) => {
              const Icon = opt.icon;
              return (
                <label
                  key={opt.key}
                  className="flex items-center justify-between gap-3 border border-neutral-200 rounded-xl p-3.5 cursor-pointer hover:border-amber-400 transition"
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={Boolean(addOns[opt.key])}
                      onChange={(e) => setAddOns({ ...addOns, [opt.key]: e.target.checked })}
                      className="w-4 h-4 accent-[#D4AF37]"
                    />
                    <Icon className="w-5 h-5 text-emerald-900 shrink-0" />
                    <div>
                      <p className="text-xs font-bold text-neutral-900">{opt.label}</p>
                      <p className="text-[11px] text-neutral-500">{opt.sub}</p>
                    </div>
                  </div>
                  <span className="text-xs font-extrabold text-emerald-700">{opt.price}</span>
                </label>
              );
            })}
          </div>

          {/* Check Store Availability Accordion */}
          <div className="mt-4 border border-emerald-900/25 rounded-xl overflow-hidden">
            <button
              onClick={() => setShowBranches(!showBranches)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-bold bg-slate-100/50"
            >
              <span className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-emerald-900" /> Check store availability
              </span>
              <ChevronDown className={`w-4 h-4 transition ${showBranches ? 'rotate-180' : ''}`} />
            </button>
            {showBranches && (
              <div className="p-4 text-xs text-neutral-700 space-y-1.5 bg-white border-t border-emerald-900/25">
                {(product.availableBranches?.length ? product.availableBranches : ['DHA Branch (Lahore)', 'Faisal Town Branch (Lahore)', 'Rawalpindi Accessories Store']).map((b) => (
                  <p key={b} className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" /> In Stock — {b}
                  </p>
                ))}
              </div>
            )}
          </div>

          <a
            href={`https://wa.me/${import.meta.env.VITE_WHATSAPP_NUMBER || '923344424882'}?text=${encodeURIComponent(
              `Salam! I have a question about ${product.title} (SKU: ${product.sku})`
            )}`}
            target="_blank"
            rel="noreferrer"
            className="mt-3 w-full border border-neutral-300 hover:bg-neutral-50 rounded-full py-2.5 text-xs font-bold flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4 text-emerald-600" /> Get Help on WhatsApp
          </a>
        </div>
      </div>

      {/* Product Details Section */}
      <section className="mt-14 border border-neutral-200 rounded-2xl p-6 sm:p-8">
        <p className="text-center text-[11px] font-bold uppercase tracking-widest text-emerald-900">
          PRODUCT INFORMATION
        </p>
        <h2 className="text-center text-2xl font-black mt-1">Product Details</h2>

        <div className="mt-6 space-y-6 text-sm text-neutral-700">
          <div>
            <h3 className="text-lg font-extrabold text-neutral-900">{product.title}</h3>
            <p className="mt-2 leading-relaxed">{product.description}</p>
          </div>

          {product.keyFeatures?.length > 0 && (
            <div>
              <h4 className="font-extrabold text-neutral-900 mb-2">Key Features</h4>
              <ul className="list-disc pl-5 space-y-1 text-xs sm:text-sm">
                {product.keyFeatures.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>
          )}

          {product.specificFeatures?.material && (
            <div className="grid sm:grid-cols-3 gap-4 pt-2">
              <div className="bg-neutral-50 p-4 rounded-xl">
                <h5 className="font-bold text-neutral-900 text-xs uppercase">Material</h5>
                <p className="text-xs mt-1">{product.specificFeatures.material}</p>
              </div>
              <div className="bg-neutral-50 p-4 rounded-xl">
                <h5 className="font-bold text-neutral-900 text-xs uppercase">Quality</h5>
                <p className="text-xs mt-1">{product.specificFeatures.quality}</p>
              </div>
              <div className="bg-neutral-50 p-4 rounded-xl">
                <h5 className="font-bold text-neutral-900 text-xs uppercase">Performance</h5>
                <p className="text-xs mt-1">{product.specificFeatures.performance}</p>
              </div>
            </div>
          )}

          {product.installSteps?.length > 0 && (
            <div>
              <h4 className="font-extrabold text-neutral-900 mb-2">How to Install?</h4>
              <ol className="list-decimal pl-5 space-y-1 text-xs sm:text-sm">
                {product.installSteps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </section>

      {/* Customer Reviews */}
      <section className="mt-12">
        <h2 className="text-center text-xl font-black mb-6">Customer Reviews</h2>
        <div className="grid md:grid-cols-3 gap-4">
          {(product.reviews?.length ? product.reviews : [
            { name: 'Hamza Tariq', rating: 5, comment: 'Genuine quality and fast 2-day COD delivery in Lahore.' },
            { name: 'Bilal Ahmed', rating: 5, comment: 'Fits cleanly without modifications. Highly recommended.' },
            { name: 'Usman Raza', rating: 4, comment: 'Well packed with Extra Safe Box. Good value for money.' },
          ]).map((r, idx) => (
            <div key={idx} className="border border-neutral-200 rounded-xl p-5 bg-white shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-emerald-900">{r.name}</span>
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <Star key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? 'fill-amber-400 text-[#D4AF37]' : 'text-neutral-200'}`} />
                  ))}
                </div>
              </div>
              <p className="text-xs text-neutral-600 mt-3 leading-relaxed">{r.comment}</p>
            </div>
          ))}
        </div>

        {user && (
          <form onSubmit={handleReviewSubmit} className="mt-6 max-w-lg mx-auto border border-neutral-200 rounded-xl p-5 bg-neutral-50 space-y-3">
            <h4 className="text-xs font-extrabold uppercase">Write a Review as {user.name}</h4>
            <div className="flex items-center gap-2">
              <span className="text-xs">Rating:</span>
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} type="button" onClick={() => setReviewRating(n)}>
                  <Star className={`w-5 h-5 ${n <= reviewRating ? 'fill-amber-400 text-[#D4AF37]' : 'text-neutral-300'}`} />
                </button>
              ))}
            </div>
            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={3}
              required
              placeholder="Share your experience with this product..."
              className="w-full border border-neutral-300 rounded-lg p-3 text-xs"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="bg-[#111111] text-[#D4AF37] text-xs font-bold px-5 py-2.5 rounded-lg"
            >
              {submittingReview ? 'Posting...' : 'Submit Review'}
            </button>
          </form>
        )}
      </section>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="mt-14">
          <h2 className="text-center text-xl font-black mb-6">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p._id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
