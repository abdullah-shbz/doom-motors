import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, CheckCircle2, FileText } from 'lucide-react';
import api, { getApiOrigin } from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';

export default function CheckoutPage() {
  const { items, addOns, subtotal, addOnsTotal, shippingFee, grandTotal, clearCart } = useCart();
  const { user } = useAuth();

  const defaultAddr = user?.addresses?.[0] || {};
  const [form, setForm] = useState({
    email: user?.email || '',
    phone: defaultAddr.phone || user?.phone || '',
    whatsappActive: true,
    whatsappUpdates: false,
    firstName: defaultAddr.firstName || user?.name?.split(' ')[0] || '',
    lastName: defaultAddr.lastName || user?.name?.split(' ').slice(1).join(' ') || '',
    address: defaultAddr.address || '',
    city: defaultAddr.city || 'Lahore',
    postalCode: defaultAddr.postalCode || '',
    paymentMethod: 'COD',
  });

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const res = await api.post('/orders', {
        customerInfo: {
          email: form.email,
          phone: form.phone,
          whatsappActive: form.whatsappActive,
          whatsappUpdates: form.whatsappUpdates,
          firstName: form.firstName,
          lastName: form.lastName,
          address: form.address,
          city: form.city,
          postalCode: form.postalCode,
          country: 'Pakistan',
        },
        items,
        addOns,
        paymentMethod: form.paymentMethod,
      });
      setCompletedOrder(res.data.order);
      clearCart();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to place order. Please check your details.');
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    const pdfHref =
      completedOrder.invoiceUrl || `${getApiOrigin()}/api/orders/${completedOrder._id}/invoice-pdf`;
    return (
      <div className="min-h-screen bg-neutral-50">
        <header className="checkout-gradient py-4 px-6 text-center">
          <Link to="/" className="font-black italic text-2xl text-white drop-shadow [-webkit-text-stroke:1px_#111]">
            DOOM MOTORS<span className="ml-1 bg-black text-[#D4AF37] text-xs px-2 py-1 rounded-full">PK</span>
          </Link>
        </header>
        <div className="max-w-xl mx-auto px-4 py-14 text-center">
          <CheckCircle2 className="w-16 h-16 text-emerald-600 mx-auto" />
          <h1 className="text-2xl font-black mt-4">Order Confirmed!</h1>
          <p className="text-sm text-neutral-600 mt-2">
            Thank you, <strong>{completedOrder.customerInfo.firstName}</strong>. Your order{' '}
            <strong className="text-black">{completedOrder.orderNumber}</strong> has been placed via{' '}
            <strong>{completedOrder.paymentMethod}</strong>.
          </p>
          <p className="text-xs text-neutral-500 mt-1">
            Total Payable: <strong>PKR Rs. {Number(completedOrder.total).toLocaleString()}</strong> • Delivery in 1–3 working days.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <a
              href={pdfHref}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold text-xs px-6 py-3 rounded-lg"
            >
              <FileText className="w-4 h-4" /> Download PDF Invoice
            </a>
            <Link
              to={`/track-order?order=${completedOrder.orderNumber}`}
              className="bg-[#111111] text-white font-bold text-xs px-6 py-3 rounded-lg"
            >
              Track Order
            </Link>
            <Link to="/" className="border border-neutral-300 bg-white text-xs font-bold px-6 py-3 rounded-lg">
              Back to Store
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Exact Yellow-to-Orange Checkout Header (matches screenshots p.40, 73) */}
      <header className="checkout-gradient py-4 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="w-6" />
          <Link to="/" className="flex items-center">
            <span className="font-black italic text-2xl text-white drop-shadow [-webkit-text-stroke:1px_#111]">
              DOOM MOTORS
            </span>
            <span className="ml-0.5 inline-flex items-center justify-center w-7 h-7 rounded-full bg-[#111111] text-[#D4AF37] text-xs font-black italic">
              PK
            </span>
          </Link>
          <Link to="/cart" className="text-white hover:opacity-80">
            <ShoppingBag className="w-5 h-5" />
          </Link>
        </div>
      </header>

      <div className="max-w-5xl mx-auto grid lg:grid-cols-12">
        {/* Left Form */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 p-6 sm:p-10 space-y-6 border-r border-neutral-200">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 text-xs font-semibold p-3 rounded-lg">
              {error}
            </div>
          )}

          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-extrabold">Contact</h2>
              {!user && (
                <Link to="/login" className="text-xs text-blue-600 underline">
                  Sign in
                </Link>
              )}
            </div>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="Email address (for invoice)"
              className="w-full border border-neutral-300 rounded-lg px-3.5 py-3 text-sm focus:ring-2 focus:ring-[#D4AF37] outline-none"
            />
            <label className="flex items-center gap-2 mt-3 text-xs text-neutral-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form.whatsappActive}
                onChange={(e) => setForm({ ...form, whatsappActive: e.target.checked })}
                className="w-4 h-4 accent-blue-600"
              />
              I am entering a valid mobile number that is also active on WhatsApp.
            </label>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg font-extrabold">Delivery</h2>
            <select disabled className="w-full border border-neutral-300 rounded-lg px-3.5 py-3 text-sm bg-neutral-50">
              <option>Pakistan</option>
            </select>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                placeholder="First name"
                className="border border-neutral-300 rounded-lg px-3.5 py-3 text-sm"
              />
              <input
                type="text"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                placeholder="Last name"
                className="border border-neutral-300 rounded-lg px-3.5 py-3 text-sm"
              />
            </div>
            <input
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="Address (House/Flat No., Street, Block, Area, Nearest Landmark)"
              className="w-full border border-neutral-300 rounded-lg px-3.5 py-3 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                placeholder="City (e.g. Lahore, Islamabad)"
                className="border border-neutral-300 rounded-lg px-3.5 py-3 text-sm"
              />
              <input
                type="text"
                value={form.postalCode}
                onChange={(e) => setForm({ ...form, postalCode: e.target.value })}
                placeholder="Postal code (optional)"
                className="border border-neutral-300 rounded-lg px-3.5 py-3 text-sm"
              />
            </div>
            <input
              type="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="Phone (e.g. 0300-1234567)"
              className="w-full border border-neutral-300 rounded-lg px-3.5 py-3 text-sm"
            />
            <label className="flex items-center gap-2 text-xs text-neutral-600 cursor-pointer">
              <input
                type="checkbox"
                checked={form.whatsappUpdates}
                onChange={(e) => setForm({ ...form, whatsappUpdates: e.target.checked })}
                className="w-4 h-4 accent-[#D4AF37]"
              />
              Message me on WhatsApp with news and offers
            </label>
          </div>

          <div>
            <h2 className="text-sm font-extrabold mb-2">Shipping method</h2>
            <div className="border border-neutral-800 rounded-lg px-4 py-3 flex items-center justify-between text-sm bg-neutral-50">
              <span>Standard Nationwide Delivery</span>
              <span className="font-bold">Rs 150.00</span>
            </div>
          </div>

          <div>
            <h2 className="text-lg font-extrabold mb-1">Payment</h2>
            <p className="text-xs text-neutral-500 mb-3">All transactions are secure and encrypted.</p>
            <div className="space-y-2">
              {['COD', 'Bank Transfer', 'Card'].map((method) => (
                <label
                  key={method}
                  className={`flex items-center gap-3 border rounded-lg px-4 py-3 text-sm cursor-pointer ${
                    form.paymentMethod === method ? 'border-blue-600 bg-blue-50/40 font-bold' : 'border-neutral-300'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={method}
                    checked={form.paymentMethod === method}
                    onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  />
                  {method === 'COD' ? 'Cash on Delivery (COD)' : method === 'Bank Transfer' ? 'Online Bank Transfer' : 'Credit / Debit Card'}
                </label>
              ))}
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting || items.length === 0}
            className="w-full bg-[#D4AF37] hover:bg-[#E5C158] disabled:opacity-50 text-black font-extrabold text-sm py-4 rounded-lg shadow transition"
          >
            {submitting ? 'Placing Order...' : 'Complete order'}
          </button>
        </form>

        {/* Right Order Summary */}
        <aside className="lg:col-span-5 bg-neutral-50 p-6 sm:p-10 space-y-5">
          {items.map((item) => (
            <div key={item.product} className="flex items-center gap-3">
              <div className="relative">
                <img
                  src={item.image || '/images/product-placeholder.svg'}
                  alt={item.title}
                  className="w-16 h-16 rounded-lg object-cover border border-neutral-200 bg-white"
                />
                <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-neutral-800 text-white text-[11px] font-bold flex items-center justify-center">
                  {item.quantity}
                </span>
              </div>
              <div className="flex-1 text-xs font-semibold text-neutral-800">{item.title}</div>
              <div className="text-xs font-bold">Rs {(item.price * item.quantity).toLocaleString()}.00</div>
            </div>
          ))}

          <div className="border-t border-neutral-200 pt-4 space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-neutral-600">Subtotal</span>
              <span className="font-semibold">Rs {subtotal.toLocaleString()}.00</span>
            </div>
            {addOnsTotal > 0 && (
              <div className="flex justify-between">
                <span className="text-neutral-600">Protection Add-ons</span>
                <span className="font-semibold">Rs {addOnsTotal.toLocaleString()}.00</span>
              </div>
            )}
            <div className="flex justify-between">
              <span className="text-neutral-600">Shipping</span>
              <span className="font-semibold">Rs {shippingFee}.00</span>
            </div>
            <div className="flex justify-between items-baseline pt-3 border-t border-neutral-200 text-base font-black">
              <span>Total</span>
              <span>
                <span className="text-xs font-normal text-neutral-500 mr-1">PKR</span>
                Rs {grandTotal.toLocaleString()}.00
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
