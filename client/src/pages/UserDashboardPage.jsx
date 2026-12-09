import React, { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Package, FileText, User, Heart, LogOut, Shield, CheckCircle2 } from 'lucide-react';
import api, { getApiOrigin } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

export default function UserDashboardPage() {
  const { user, logout, refreshProfile } = useAuth();
  const { addToCart } = useCart();
  const [searchParams] = useSearchParams();

  const [tab, setTab] = useState(searchParams.get('tab') || 'orders');
  const [orders, setOrders] = useState([]);
  const [profileForm, setProfileForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    whatsappActive: user?.whatsappActive !== false,
  });
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    api
      .get('/orders/mine')
      .then((res) => setOrders(res.data.orders || []))
      .catch(() => {});
  }, []);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    await api.put('/auth/profile', profileForm);
    await refreshProfile();
    setSavedMsg('Profile updated!');
    setTimeout(() => setSavedMsg(''), 3000);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-200">
        <div>
          <h1 className="text-2xl font-black">My Account</h1>
          <p className="text-xs text-neutral-500 mt-0.5">
            Signed in as <strong>{user?.name}</strong> ({user?.email})
          </p>
        </div>
        <div className="flex items-center gap-3">
          {user?.role === 'admin' && (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 bg-[#111111] text-[#D4AF37] text-xs font-bold px-4 py-2 rounded-lg"
            >
              <Shield className="w-4 h-4" /> Open Admin Panel
            </Link>
          )}
          <button
            onClick={logout}
            className="inline-flex items-center gap-1.5 border border-neutral-300 hover:bg-neutral-100 text-xs font-bold px-4 py-2 rounded-lg"
          >
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>
      </div>

      <div className="mt-8 grid lg:grid-cols-12 gap-8">
        {/* Sidebar Tabs */}
        <aside className="lg:col-span-3 space-y-1.5">
          {[
            { id: 'orders', label: 'My Orders', icon: Package },
            { id: 'invoices', label: 'My Invoices (PDF)', icon: FileText },
            { id: 'profile', label: 'My Profile', icon: User },
            { id: 'wishlist', label: 'Wishlist', icon: Heart },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-bold transition ${
                  tab === item.id
                    ? 'bg-[#111111] text-[#D4AF37]'
                    : 'bg-neutral-50 text-neutral-700 hover:bg-neutral-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </aside>

        {/* Main Content */}
        <div className="lg:col-span-9">
          {tab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-black">Order History ({orders.length})</h2>
              {orders.length === 0 ? (
                <div className="border border-neutral-200 rounded-2xl p-10 text-center text-sm text-neutral-500">
                  No orders yet.{' '}
                  <Link to="/collections" className="text-emerald-900 font-bold underline">
                    Start shopping
                  </Link>
                </div>
              ) : (
                orders.map((o) => (
                  <div key={o._id} className="border border-neutral-200 rounded-2xl p-5 bg-white space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                      <div>
                        <span className="font-black text-sm">{o.orderNumber}</span>
                        <span className="text-xs text-neutral-500 ml-3">
                          {new Date(o.createdAt).toLocaleDateString('en-PK')}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="bg-emerald-950/10 text-amber-900 text-xs font-extrabold px-3 py-1 rounded-full">
                          {o.status}
                        </span>
                        <a
                          href={o.invoiceUrl || `${getApiOrigin()}/api/orders/${o._id}/invoice-pdf`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                        >
                          <FileText className="w-3.5 h-3.5" /> PDF
                        </a>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      {o.items.map((i, idx) => (
                        <div key={idx} className="flex justify-between">
                          <span>
                            {i.title} × <strong>{i.quantity}</strong>
                          </span>
                          <span className="font-semibold">Rs. {(i.price * i.quantity).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                    <div className="pt-2 border-t border-neutral-100 flex flex-wrap justify-between text-xs">
                      <span className="text-neutral-500">
                        Payment: <strong>{o.paymentMethod}</strong> • Tracking: <strong>{o.trackingNumber || 'Pending'}</strong>
                      </span>
                      <span className="font-black text-sm">Total: PKR Rs. {Number(o.total).toLocaleString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {tab === 'invoices' && (
            <div className="space-y-4">
              <h2 className="text-lg font-black">My Invoices</h2>
              <div className="overflow-x-auto border border-neutral-200 rounded-2xl">
                <table className="w-full text-xs text-left">
                  <thead className="bg-neutral-50 border-b border-neutral-200 font-bold">
                    <tr>
                      <th className="p-3.5">Invoice #</th>
                      <th className="p-3.5">Date</th>
                      <th className="p-3.5">Total</th>
                      <th className="p-3.5">Email / WhatsApp</th>
                      <th className="p-3.5 text-right">PDF</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-200">
                    {orders.map((o) => (
                      <tr key={o._id}>
                        <td className="p-3.5 font-extrabold">{o.orderNumber}</td>
                        <td className="p-3.5">{new Date(o.createdAt).toLocaleDateString('en-PK')}</td>
                        <td className="p-3.5 font-bold">PKR Rs. {Number(o.total).toLocaleString()}</td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold mr-1 ${o.invoiceEmailSent ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-100 text-neutral-500'}`}>
                            Email {o.invoiceEmailSent ? 'Sent' : 'Queued'}
                          </span>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${o.whatsappInvoiceSent ? 'bg-emerald-100 text-emerald-700' : 'bg-neutral-100 text-neutral-500'}`}>
                            WhatsApp {o.whatsappInvoiceSent ? 'Sent' : 'Queued'}
                          </span>
                        </td>
                        <td className="p-3.5 text-right">
                          <a
                            href={o.invoiceUrl || `${getApiOrigin()}/api/orders/${o._id}/invoice-pdf`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-1 bg-[#D4AF37] text-black font-bold px-3 py-1.5 rounded-lg"
                          >
                            <FileText className="w-3.5 h-3.5" /> Download
                          </a>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {tab === 'profile' && (
            <form onSubmit={handleProfileSave} className="max-w-lg border border-neutral-200 rounded-2xl p-6 space-y-4">
              <h2 className="text-lg font-black">Profile Settings</h2>
              {savedMsg && (
                <p className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4" /> {savedMsg}
                </p>
              )}
              <div>
                <label className="text-xs font-bold block mb-1">Full Name</label>
                <input
                  type="text"
                  value={profileForm.name}
                  onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })}
                  className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Phone / WhatsApp</label>
                <input
                  type="tel"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
                />
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={profileForm.whatsappActive}
                  onChange={(e) => setProfileForm({ ...profileForm, whatsappActive: e.target.checked })}
                />
                Receive WhatsApp order invoices &amp; updates
              </label>
              <button type="submit" className="bg-[#111111] text-[#D4AF37] font-extrabold text-xs px-6 py-3 rounded-lg">
                Save Changes
              </button>
            </form>
          )}

          {tab === 'wishlist' && (
            <div>
              <h2 className="text-lg font-black mb-4">Saved Wishlist</h2>
              {!user?.wishlist?.length ? (
                <p className="text-sm text-neutral-500">Your wishlist is empty.</p>
              ) : (
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {user.wishlist.map((p) => (
                    <div key={p._id} className="border border-neutral-200 rounded-xl p-4 flex flex-col">
                      <img src={p.images?.[0] || '/images/product-placeholder.svg'} alt={p.title} className="aspect-square rounded-lg object-cover" />
                      <Link to={`/products/${p.slug}`} className="text-xs font-bold mt-2 line-clamp-2">
                        {p.title}
                      </Link>
                      <p className="text-sm font-black mt-1">Rs.{Number(p.price).toLocaleString()}</p>
                      <button
                        onClick={() => addToCart(p, 1)}
                        className="mt-3 bg-[#D4AF37] text-black text-xs font-extrabold py-2 rounded-lg"
                      >
                        Add to Cart
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
