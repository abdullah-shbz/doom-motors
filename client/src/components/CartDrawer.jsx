import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { X, Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartDrawer() {
  const { items, drawerOpen, setDrawerOpen, updateQty, removeItem, subtotal } = useCart();
  const navigate = useNavigate();

  if (!drawerOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-black/50 backdrop-blur-[1px]"
        onClick={() => setDrawerOpen(false)}
      />

      <aside className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col z-10">
        <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
          <h2 className="text-sm font-extrabold uppercase tracking-wider">SHOPPING CART</h2>
          <button onClick={() => setDrawerOpen(false)} className="p-1 text-neutral-500 hover:text-black">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-16 text-neutral-500">
              <ShoppingBag className="w-12 h-12 mx-auto text-neutral-300 mb-3" />
              <p className="text-sm font-medium">Your cart is empty</p>
              <button
                onClick={() => {
                  setDrawerOpen(false);
                  navigate('/collections');
                }}
                className="mt-4 bg-[#D4AF37] text-black text-xs font-bold px-5 py-2.5 rounded-full"
              >
                Browse Accessories
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div key={item.product} className="flex gap-3 pb-4 border-b border-neutral-100">
                <img
                  src={item.image || '/images/product-placeholder.svg'}
                  alt={item.title}
                  className="w-20 h-20 rounded-lg object-cover border border-neutral-200 shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.slug}`}
                    onClick={() => setDrawerOpen(false)}
                    className="text-xs font-bold text-neutral-900 line-clamp-2 hover:text-emerald-900"
                  >
                    {item.title}
                  </Link>
                  <p className="text-xs font-semibold text-neutral-600 mt-1">
                    Rs.{Number(item.price).toLocaleString()}
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center border border-neutral-300 rounded-full">
                      <button
                        onClick={() => updateQty(item.product, item.quantity - 1)}
                        className="px-2.5 py-1 hover:bg-neutral-100 rounded-l-full"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="px-2.5 text-xs font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.product, item.quantity + 1)}
                        disabled={typeof item.stock === 'number' && item.quantity >= item.stock}
                        className="px-2.5 py-1 hover:bg-neutral-100 rounded-r-full disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.product)}
                      className="text-neutral-400 hover:text-red-600 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-5 border-t border-neutral-200 bg-neutral-50 space-y-3">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold text-neutral-600">Subtotal:</span>
              <span className="font-extrabold text-neutral-900">
                Rs.{Number(subtotal).toLocaleString()} PKR
              </span>
            </div>
            <Link
              to="/cart"
              onClick={() => setDrawerOpen(false)}
              className="block w-full text-center border border-neutral-300 bg-white hover:bg-neutral-100 text-neutral-900 text-xs font-extrabold uppercase py-3 rounded-full transition"
            >
              VIEW CART
            </Link>
            <Link
              to="/checkout"
              onClick={() => setDrawerOpen(false)}
              className="block w-full text-center bg-[#064E3B] hover:bg-emerald-800 text-white text-xs font-extrabold uppercase py-3 rounded-full transition"
            >
              CHECK OUT
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
