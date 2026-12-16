import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, Plus, Minus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartPage() {
  const { items, addOns, setAddOns, updateQty, removeItem, subtotal, addOnsTotal } = useCart();

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <ShoppingBag className="w-16 h-16 mx-auto text-neutral-300 mb-4" />
        <h1 className="text-2xl font-black">Your Shopping Cart is Empty</h1>
        <p className="text-sm text-neutral-500 mt-2">Explore 25,000+ genuine car accessories and Maximus PPF packages.</p>
        <Link
          to="/collections"
          className="inline-block mt-6 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold text-sm px-8 py-3 rounded-full"
        >
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="bg-neutral-100 py-6 text-center border-b border-neutral-200">
        <h1 className="text-xl font-black">Shopping Cart</h1>
      </div>

      <div className="max-w-6xl mx-auto px-4 lg:px-8 py-10">
        {/* Cart Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-neutral-200 text-xs font-extrabold uppercase text-neutral-600">
                <th className="py-3">PRODUCT</th>
                <th className="py-3 text-center">PRICE</th>
                <th className="py-3 text-center">QUANTITY</th>
                <th className="py-3 text-right">TOTAL</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {items.map((item) => (
                <tr key={item.product}>
                  <td className="py-5 pr-4">
                    <div className="flex items-center gap-4">
                      <img
                        src={item.image || '/images/product-placeholder.svg'}
                        alt={item.title}
                        className="w-20 h-20 rounded-lg object-cover border border-neutral-200"
                      />
                      <div>
                        <Link to={`/products/${item.slug}`} className="text-sm font-bold text-neutral-900 hover:text-emerald-900">
                          {item.title}
                        </Link>
                        <button
                          onClick={() => removeItem(item.product)}
                          className="mt-2 flex items-center gap-1 text-xs text-neutral-400 hover:text-red-600"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Remove
                        </button>
                      </div>
                    </div>
                  </td>
                  <td className="py-5 text-center text-sm font-semibold">
                    Rs.{Number(item.price).toLocaleString()}
                  </td>
                  <td className="py-5 text-center">
                    <div className="inline-flex items-center border border-neutral-400 rounded-full">
                      <button
                        onClick={() => updateQty(item.product, item.quantity - 1)}
                        className="px-3 py-1.5 hover:bg-neutral-100 rounded-l-full"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-3.5 text-sm font-bold">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.product, item.quantity + 1)}
                        disabled={typeof item.stock === 'number' && item.quantity >= item.stock}
                        className="px-3 py-1.5 hover:bg-neutral-100 rounded-r-full disabled:opacity-40 disabled:cursor-not-allowed"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                  <td className="py-5 text-right text-sm font-extrabold">
                    Rs.{(item.price * item.quantity).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Bottom Add-Ons & Checkout CTA (matches screenshots p.41, 72) */}
        <div className="mt-8 grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-3">
            {[
              { key: 'extraSafeBox', title: 'Extra Safe Box (+Rs. 80)', desc: 'Non Volumetric Items in Corrugated box' },
              { key: 'extendedReturn', title: '30 Days Extended Returns (+Rs. 200)', desc: 'Returns Upto 30 Days T&C Applied*' },
              { key: 'insuredShipping', title: 'Insured Shipping (+Rs. 100)', desc: 'Put Insurance to Package incase of Breakage' },
            ].map((opt) => (
              <label key={opt.key} className="flex items-start gap-3 border border-neutral-400 rounded-md p-4 cursor-pointer hover:bg-neutral-50">
                <input
                  type="checkbox"
                  checked={Boolean(addOns[opt.key])}
                  onChange={(e) => setAddOns({ ...addOns, [opt.key]: e.target.checked })}
                  className="mt-1 w-4 h-4 accent-[#D4AF37]"
                />
                <div>
                  <p className="text-xs font-extrabold text-neutral-900">{opt.title}</p>
                  <p className="text-xs text-neutral-600 mt-0.5">{opt.desc}</p>
                </div>
              </label>
            ))}
          </div>

          <div className="text-right space-y-3">
            <div className="text-base font-black">
              SUBTOTAL: <span className="ml-4">RS.{(subtotal + addOnsTotal).toLocaleString()}</span>
            </div>
            <p className="text-xs text-neutral-500">Standard nationwide shipping (Rs. 150) calculated at checkout.</p>
            <Link
              to="/checkout"
              className="inline-block bg-[#064E3B] hover:bg-emerald-800 text-white font-extrabold text-sm px-10 py-3.5 rounded-full shadow transition"
            >
              Check Out
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
