import React from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingBag, Heart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function ProductCard({ product }) {
  const { items, addToCart } = useCart();
  const { user, toggleWishlist } = useAuth();
  const outOfStock = typeof product.stock === 'number' && product.stock <= 0;
  const inCartQty = items.find((i) => i.product === product._id)?.quantity || 0;
  const maxReached = typeof product.stock === 'number' && inCartQty >= product.stock;

  const discount =
    product.compareAtPrice && product.compareAtPrice > product.price
      ? Math.round(((product.compareAtPrice - product.price) / product.compareAtPrice) * 100)
      : 0;

  const isWishlisted = user?.wishlist?.some(
    (w) => (typeof w === 'string' ? w : w._id) === product._id
  );

  return (
    <div className="group bg-white rounded-xl border border-neutral-200 overflow-hidden hover:shadow-lg transition flex flex-col">
      <div className="relative aspect-square bg-neutral-100 overflow-hidden">
        <Link to={`/products/${product.slug}`} className="block w-full h-full">
          <img
            src={product.images?.[0] || '/images/product-placeholder.svg'}
            alt={product.title}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = '/images/product-placeholder.svg';
            }}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </Link>

        {outOfStock ? (
          <span className="absolute top-2.5 left-2.5 bg-neutral-900 text-white text-[11px] font-extrabold px-2 py-0.5 rounded">
            OUT OF STOCK
          </span>
        ) : (
          discount > 0 && (
            <span className="absolute top-2.5 left-2.5 bg-red-600 text-white text-[11px] font-extrabold px-2 py-0.5 rounded">
              -{discount}%
            </span>
          )
        )}

        {user && (
          <button
            onClick={() => toggleWishlist(product._id)}
            aria-label="Toggle wishlist"
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 hover:bg-white shadow flex items-center justify-center"
          >
            <Heart
              className={`w-4 h-4 ${
                isWishlisted ? 'fill-red-500 text-red-500' : 'text-neutral-600'
              }`}
            />
          </button>
        )}

        <button
          onClick={() => addToCart(product, 1)}
          disabled={outOfStock || maxReached}
          className="absolute bottom-2.5 right-2.5 bg-[#D4AF37] hover:bg-amber-500 text-black p-2 rounded-full shadow-md opacity-95 group-hover:opacity-100 transition disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:bg-[#D4AF37]"
          title={outOfStock ? 'Out of Stock' : maxReached ? 'Max Stock in Cart' : 'Quick Add to Cart'}
        >
          <ShoppingBag className="w-4 h-4" />
        </button>
      </div>

      <div className="p-3.5 flex-1 flex flex-col">
        <Link
          to={`/products/${product.slug}`}
          className="text-xs sm:text-sm font-semibold text-neutral-900 line-clamp-2 hover:text-emerald-900 transition"
        >
          {product.title}
        </Link>

        <div className="flex items-center gap-1 mt-1.5">
          {[1, 2, 3, 4, 5].map((n) => (
            <Star
              key={n}
              className={`w-3 h-3 ${
                n <= Math.round(product.rating || 4.7)
                  ? 'fill-amber-400 text-[#D4AF37]'
                  : 'text-neutral-300'
              }`}
            />
          ))}
          <span className="text-[11px] text-neutral-500 ml-1">
            {product.reviewCount || 0} reviews
          </span>
        </div>

        <div className="mt-auto pt-2.5 flex items-baseline gap-2">
          <span className="text-sm sm:text-base font-extrabold text-neutral-900">
            Rs.{Number(product.price).toLocaleString()}
          </span>
          {product.compareAtPrice > product.price && (
            <span className="text-xs text-neutral-400 line-through">
              Rs.{Number(product.compareAtPrice).toLocaleString()}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
