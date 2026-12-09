import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Package, Truck, CheckCircle2, FileText } from 'lucide-react';
import api, { getApiOrigin } from '../api/axios';

const STEPS = ['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered'];

export default function TrackOrderPage() {
  const [searchParams] = useSearchParams();
  const [orderNum, setOrderNum] = useState(searchParams.get('order') || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (num) => {
    if (!num.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.get(`/orders/track/${encodeURIComponent(num.trim())}`);
      setOrder(res.data.order);
    } catch (err) {
      setOrder(null);
      setError(err.response?.data?.message || 'Order not found. Try SM-784210.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (searchParams.get('order')) fetchOrder(searchParams.get('order'));
  }, [searchParams]);

  const currentIdx = order ? STEPS.indexOf(order.status) : -1;

  return (
    <div className="max-w-3xl mx-auto px-4 py-14">
      <div className="text-center">
        <h1 className="text-3xl font-black">Track Your Shipment</h1>
        <p className="text-sm text-neutral-500 mt-1">Enter your DOOM Motors Order Number (e.g. SM-784210)</p>
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          fetchOrder(orderNum);
        }}
        className="mt-6 flex gap-2"
      >
        <input
          type="text"
          value={orderNum}
          onChange={(e) => setOrderNum(e.target.value)}
          placeholder="Order Number (e.g. SM-784210)"
          className="flex-1 border border-neutral-300 rounded-xl px-4 py-3 text-sm"
        />
        <button
          type="submit"
          disabled={loading}
          className="bg-[#111111] hover:bg-neutral-800 text-[#D4AF37] font-extrabold text-sm px-6 py-3 rounded-xl flex items-center gap-2"
        >
          <Search className="w-4 h-4" /> Track
        </button>
      </form>

      {error && <p className="mt-4 text-center text-sm text-red-600 font-semibold">{error}</p>}

      {order && (
        <div className="mt-8 border border-neutral-200 rounded-2xl p-6 bg-white shadow-sm space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 pb-4">
            <div>
              <p className="text-xs text-neutral-500">Order Number</p>
              <p className="text-xl font-black">{order.orderNumber}</p>
            </div>
            <span className="bg-emerald-950/10 text-amber-800 text-xs font-extrabold px-3 py-1 rounded-full">
              {order.status}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 text-center">
            {STEPS.map((s, idx) => (
              <div key={s} className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                    idx <= currentIdx ? 'bg-emerald-600 text-white' : 'bg-neutral-200 text-neutral-500'
                  }`}
                >
                  {idx <= currentIdx ? <CheckCircle2 className="w-4 h-4" /> : idx + 1}
                </div>
                <span className="text-[11px] font-semibold mt-1.5">{s}</span>
              </div>
            ))}
          </div>

          <div className="bg-neutral-50 rounded-xl p-4 text-xs space-y-1.5">
            <p className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-emerald-900" />
              Tracking Code: <strong>{order.trackingNumber || 'Pending Courier Pickup'}</strong>
            </p>
            <p className="flex items-center gap-2">
              <Package className="w-4 h-4 text-emerald-900" />
              Destination: <strong>{order.customerInfo?.city || 'Pakistan'}</strong> • Total:{' '}
              <strong>PKR Rs. {Number(order.total).toLocaleString()}</strong> ({order.paymentMethod})
            </p>
          </div>

          <a
            href={order.invoiceUrl || `${getApiOrigin()}/api/orders/${order._id}/invoice-pdf`}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-2 bg-[#D4AF37] text-black font-bold text-xs px-5 py-2.5 rounded-lg"
          >
            <FileText className="w-4 h-4" /> View PDF Invoice
          </a>
        </div>
      )}
    </div>
  );
}
