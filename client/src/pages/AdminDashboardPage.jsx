import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  Package,
  ShoppingCart,
  Users,
  MessageSquare,
  Plus,
  Trash2,
  Edit3,
  Upload,
  Sparkles,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
} from 'lucide-react';
import api, { getApiOrigin } from '../api/axios';

const ADMIN_PAGE_LIMIT = 50;

const CATEGORIES = [
  'LED & Lighting',
  'Exterior',
  'Interior',
  'Car Care',
  'Modifications',
  'Gadgets',
  'Paint Protection Film',
  'Alloy Rims',
  'Horns',
];

const EMPTY_PRODUCT = {
  title: '',
  sku: '',
  price: '',
  compareAtPrice: '',
  category: 'LED & Lighting',
  brand: 'Maximus',
  stock: 15,
  description: '',
  images: ['/images/product-placeholder.svg'],
};

function getPageRange(current, totalPages) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }
  if (current <= 4) {
    return [1, 2, 3, 4, 5, '...', totalPages];
  }
  if (current >= totalPages - 3) {
    return [
      1,
      '...',
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }
  return [1, '...', current - 1, current, current + 1, '...', totalPages];
}

export default function AdminDashboardPage() {
  const [tab, setTab] = useState('analytics');
  const [analytics, setAnalytics] = useState(null);
  const [products, setProducts] = useState([]);
  const [productPage, setProductPage] = useState(1);
  const [productPages, setProductPages] = useState(1);
  const [productTotal, setProductTotal] = useState(0);
  const [productsLoading, setProductsLoading] = useState(false);
  const [searchInput, setSearchInput] = useState('');
  const [productSearch, setProductSearch] = useState('');
  const [productCategory, setProductCategory] = useState('ALL');
  const [jumpPage, setJumpPage] = useState('');

  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [inquiries, setInquiries] = useState([]);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState('');

  const productsReqRef = useRef(0);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3500);
  };

  const loadMeta = useCallback(async () => {
    const [an, or, us, inq] = await Promise.allSettled([
      api.get('/admin/analytics'),
      api.get('/orders'),
      api.get('/admin/users'),
      api.get('/admin/inquiries'),
    ]);
    if (an.status === 'fulfilled') setAnalytics(an.value.data);
    if (or.status === 'fulfilled') setOrders(or.value.data.orders || []);
    if (us.status === 'fulfilled') setUsers(us.value.data.users || []);
    if (inq.status === 'fulfilled') setInquiries(inq.value.data.inquiries || []);
  }, []);

  const loadProducts = useCallback(async (page, search, category) => {
    const reqId = ++productsReqRef.current;
    setProductsLoading(true);
    try {
      const params = new URLSearchParams();
      params.set('limit', String(ADMIN_PAGE_LIMIT));
      params.set('page', String(page));
      if (category && category !== 'ALL') params.set('category', category);
      if (search) params.set('search', search);

      const res = await api.get(`/products?${params.toString()}`);
      if (reqId !== productsReqRef.current) return;
      setProducts(res.data.products || []);
      setProductTotal(res.data.total || 0);
      setProductPages(res.data.pages || 1);
    } catch {
      if (reqId !== productsReqRef.current) return;
      setProducts([]);
      setProductTotal(0);
      setProductPages(1);
    } finally {
      if (reqId === productsReqRef.current) setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadMeta();
  }, [loadMeta]);

  useEffect(() => {
    loadProducts(productPage, productSearch, productCategory);
  }, [loadProducts, productPage, productSearch, productCategory]);

  // Debounce search input so we don't hit MongoDB on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== productSearch) {
        setProductPage(1);
        setProductSearch(trimmed);
      }
    }, 350);
    return () => clearTimeout(timer);
  }, [searchInput, productSearch]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const trimmed = searchInput.trim();
    if (trimmed !== productSearch || productPage !== 1) {
      setProductPage(1);
      setProductSearch(trimmed);
    }
  };

  const goToProductPage = (nextPage) => {
    const target = Math.max(1, Math.min(nextPage, productPages || 1));
    setProductPage(target);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const num = parseInt(jumpPage, 10);
    if (!Number.isNaN(num)) {
      goToProductPage(num);
      setJumpPage('');
    }
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append('image', file);
      const res = await api.post('/products/upload-image', fd, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setForm((prev) => ({ ...prev, images: [res.data.url] }));
      showToast('Image uploaded to Cloudinary!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Cloudinary upload failed — paste an image URL instead.');
    } finally {
      setUploading(false);
    }
  };

  const handleProductSave = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      price: Number(form.price),
      compareAtPrice: Number(form.compareAtPrice) || 0,
      stock: Number(form.stock) || 0,
    };
    if (editingId) {
      await api.put(`/products/${editingId}`, payload);
      showToast('Product updated!');
    } else {
      await api.post('/products', payload);
      showToast('Product created!');
    }
    setModalOpen(false);
    setEditingId(null);
    setForm(EMPTY_PRODUCT);
    loadMeta();
    loadProducts(productPage, productSearch, productCategory);
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    await api.delete(`/products/${id}`);
    showToast('Product deleted');
    loadMeta();
    if (products.length === 1 && productPage > 1) {
      setProductPage(productPage - 1);
    } else {
      loadProducts(productPage, productSearch, productCategory);
    }
  };

  const handleOrderUpdate = async (orderId, status, trackingNumber) => {
    await api.put(`/orders/${orderId}/status`, { status, trackingNumber });
    showToast('Order updated');
    loadMeta();
  };

  const handleRetriggerN8n = async (orderId) => {
    const res = await api.post(`/orders/${orderId}/retrigger-n8n`);
    showToast(res.data.message);
  };

  const handleRoleToggle = async (u) => {
    const nextRole = u.role === 'admin' ? 'customer' : 'admin';
    await api.put(`/admin/users/${u._id}/role`, { role: nextRole });
    showToast(`${u.name} is now ${nextRole}`);
    loadMeta();
  };

  const totalListingsCount = analytics?.kpis?.totalProducts ?? productTotal;
  const startItem = productTotal === 0 ? 0 : (productPage - 1) * ADMIN_PAGE_LIMIT + 1;
  const endItem = Math.min(productPage * ADMIN_PAGE_LIMIT, productTotal);
  const pageItems = getPageRange(productPage, productPages);

  return (
    <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-neutral-200">
        <div>
          <span className="bg-[#111111] text-[#D4AF37] text-[10px] font-black uppercase px-2.5 py-1 rounded">
            ADMIN PANEL
          </span>
          <h1 className="text-2xl font-black mt-1">DOOM Motors Operations</h1>
        </div>
        {toast && (
          <div className="bg-emerald-600 text-white text-xs font-bold px-4 py-2 rounded-lg shadow">
            {toast}
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="mt-6 flex flex-wrap gap-2">
        {[
          { id: 'analytics', label: 'Analytics & AI Insights', icon: BarChart3 },
          {
            id: 'products',
            label: `Listings (${Number(totalListingsCount).toLocaleString()})`,
            icon: Package,
          },
          { id: 'orders', label: `Orders (${orders.length})`, icon: ShoppingCart },
          { id: 'users', label: `Users (${users.length})`, icon: Users },
          { id: 'inquiries', label: `Inquiries (${inquiries.length})`, icon: MessageSquare },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold transition ${
                tab === t.id ? 'bg-[#111111] text-[#D4AF37]' : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
              }`}
            >
              <Icon className="w-4 h-4" /> {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: ANALYTICS & n8n AI ORDER ANALYSIS */}
      {tab === 'analytics' && analytics && (
        <div className="mt-6 space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              ['Total Revenue', `PKR Rs. ${Number(analytics.kpis.totalRevenue).toLocaleString()}`],
              ['Total Orders', analytics.kpis.totalOrders],
              ['Active Products', Number(analytics.kpis.totalProducts).toLocaleString()],
              ['Registered Users', analytics.kpis.totalUsers],
            ].map(([label, val]) => (
              <div key={label} className="bg-white border border-neutral-200 rounded-2xl p-5">
                <p className="text-xs text-neutral-500 font-semibold">{label}</p>
                <p className="text-2xl font-black mt-1 text-neutral-900">{val}</p>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* n8n AI Order Analysis Feed */}
            <div className="border border-neutral-200 rounded-2xl p-5 bg-white">
              <h2 className="text-sm font-black flex items-center gap-2 mb-4">
                <Sparkles className="w-4 h-4 text-[#D4AF37]" /> n8n AI Order Analysis Feed
              </h2>
              <div className="space-y-3">
                {analytics.aiInsights.length === 0 ? (
                  <p className="text-xs text-neutral-500">No AI analyses recorded yet. Connect n8n Workflow 02 to populate automatically.</p>
                ) : (
                  analytics.aiInsights.map((ai) => (
                    <div key={ai.orderId} className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="font-extrabold">{ai.orderNumber} — {ai.city}</span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                            ai.riskLevel === 'High'
                              ? 'bg-red-100 text-red-700'
                              : ai.riskLevel === 'Medium'
                              ? 'bg-emerald-950/10 text-amber-800'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {ai.riskLevel} Risk
                        </span>
                      </div>
                      <p className="text-neutral-700">{ai.summary}</p>
                      {ai.recommendedAction && (
                        <p className="text-neutral-500 italic">Action: {ai.recommendedAction}</p>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Revenue by City & Low Stock */}
            <div className="space-y-6">
              <div className="border border-neutral-200 rounded-2xl p-5 bg-white">
                <h2 className="text-sm font-black mb-4">Revenue by City</h2>
                <div className="space-y-2.5 text-xs">
                  {analytics.revenueByCity.map((c) => (
                    <div key={c.city} className="flex items-center justify-between">
                      <span className="font-bold">{c.city}</span>
                      <span className="font-extrabold text-emerald-900">PKR Rs. {Number(c.revenue).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="border border-red-200 rounded-2xl p-5 bg-red-50/40">
                <h2 className="text-sm font-black text-red-700 mb-3">Low Stock Alerts (&le; 5 left)</h2>
                <div className="space-y-2 text-xs">
                  {analytics.lowStockProducts.map((p) => (
                    <div key={p._id} className="flex justify-between">
                      <span className="truncate pr-3 font-medium">{p.title}</span>
                      <span className="font-black text-red-600 shrink-0">{p.stock} left</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: MANAGE PRODUCTS */}
      {tab === 'products' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex flex-wrap items-center gap-2 flex-1 min-w-[260px]">
              <form onSubmit={handleSearchSubmit} className="relative flex-1 max-w-sm">
                <Search className="w-3.5 h-3.5 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search title, SKU, or brand..."
                  className="w-full border border-neutral-300 rounded-lg pl-8 pr-8 py-2 text-xs font-medium focus:outline-none focus:border-[#111111]"
                />
                {searchInput && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchInput('');
                      setProductSearch('');
                      setProductPage(1);
                    }}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-neutral-400 hover:text-neutral-700"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </form>

              <select
                value={productCategory}
                onChange={(e) => {
                  setProductCategory(e.target.value);
                  setProductPage(1);
                }}
                className="border border-neutral-300 rounded-lg px-3 py-2 text-xs font-semibold"
              >
                <option value="ALL">All Categories</option>
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => {
                setEditingId(null);
                setForm(EMPTY_PRODUCT);
                setModalOpen(true);
              }}
              className="inline-flex items-center gap-2 bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold text-xs px-5 py-2.5 rounded-lg"
            >
              <Plus className="w-4 h-4" /> Add Product
            </button>
          </div>

          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-600 font-semibold">
            <span>
              {productsLoading
                ? 'Loading products...'
                : `Showing ${startItem.toLocaleString()}–${endItem.toLocaleString()} of ${productTotal.toLocaleString()} products`}
            </span>
            {productPages > 1 && (
              <span>
                Page {productPage} of {productPages}
              </span>
            )}
          </div>

          <div className="overflow-x-auto border border-neutral-200 rounded-2xl">
            <table className="w-full text-xs text-left">
              <thead className="bg-neutral-50 border-b border-neutral-200 font-bold">
                <tr>
                  <th className="p-3">Product</th>
                  <th className="p-3">SKU</th>
                  <th className="p-3">Category</th>
                  <th className="p-3">Price</th>
                  <th className="p-3">Stock</th>
                  <th className="p-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200">
                {productsLoading ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-neutral-500">
                      Loading listings...
                    </td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-10 text-center text-neutral-500">
                      No products matched your search or category filter.
                    </td>
                  </tr>
                ) : (
                  products.map((p) => (
                    <tr key={p._id}>
                      <td className="p-3 flex items-center gap-3">
                        <img
                          src={p.images?.[0] || '/images/product-placeholder.svg'}
                          alt={p.title}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = '/images/product-placeholder.svg';
                          }}
                          className="w-10 h-10 rounded object-cover border shrink-0"
                        />
                        <span className="font-bold line-clamp-1 max-w-xs">{p.title}</span>
                      </td>
                      <td className="p-3 font-mono">{p.sku}</td>
                      <td className="p-3">{p.category}</td>
                      <td className="p-3 font-bold">Rs. {Number(p.price).toLocaleString()}</td>
                      <td className="p-3">
                        <span className={`font-bold ${p.stock <= 5 ? 'text-red-600' : 'text-emerald-700'}`}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="p-3 text-right space-x-2 whitespace-nowrap">
                        <button
                          onClick={() => {
                            setEditingId(p._id);
                            setForm({
                              title: p.title,
                              sku: p.sku,
                              price: p.price,
                              compareAtPrice: p.compareAtPrice || '',
                              category: p.category,
                              brand: p.brand || 'Maximus',
                              stock: p.stock,
                              description: p.description || '',
                              images: p.images?.length ? p.images : ['/images/product-placeholder.svg'],
                            });
                            setModalOpen(true);
                          }}
                          className="p-1.5 rounded bg-neutral-100 hover:bg-neutral-200"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p._id)}
                          className="p-1.5 rounded bg-red-50 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Bar */}
          {productPages > 1 && (
            <div className="mt-6 flex flex-col items-center gap-3">
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  disabled={productPage <= 1 || productsLoading}
                  onClick={() => goToProductPage(productPage - 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-800 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  <ChevronLeft className="w-4 h-4" /> Prev
                </button>

                {pageItems.map((item, idx) =>
                  item === '...' ? (
                    <span
                      key={`dots-${idx}`}
                      className="px-2 text-xs font-bold text-neutral-400 select-none"
                    >
                      ...
                    </span>
                  ) : (
                    <button
                      key={item}
                      type="button"
                      disabled={productsLoading}
                      onClick={() => goToProductPage(item)}
                      className={`min-w-[36px] h-9 px-3 rounded-lg border text-xs font-bold transition ${
                        item === productPage
                          ? 'bg-[#111111] text-[#D4AF37] border-[#111111]'
                          : 'bg-white text-neutral-800 border-neutral-300 hover:bg-neutral-100'
                      }`}
                    >
                      {item}
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={productPage >= productPages || productsLoading}
                  onClick={() => goToProductPage(productPage + 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-800 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Next <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
                <label htmlFor="admin-jump-page" className="text-xs font-semibold text-neutral-500">
                  Jump to page:
                </label>
                <input
                  id="admin-jump-page"
                  type="number"
                  min={1}
                  max={productPages}
                  value={jumpPage}
                  onChange={(e) => setJumpPage(e.target.value)}
                  placeholder={`1–${productPages}`}
                  className="w-20 border border-neutral-300 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-center focus:outline-none focus:border-[#111111]"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#111111] text-[#D4AF37] text-xs font-bold hover:opacity-90 transition"
                >
                  Go
                </button>
              </form>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: MANAGE ORDERS */}
      {tab === 'orders' && (
        <div className="mt-6 space-y-4">
          {orders.map((o) => (
            <div key={o._id} className="border border-neutral-200 rounded-2xl p-5 bg-white space-y-3 text-xs">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-black text-sm">{o.orderNumber}</span>
                  <span className="ml-3 text-neutral-500">
                    {o.customerInfo?.firstName} {o.customerInfo?.lastName} • {o.customerInfo?.city} • {o.customerInfo?.phone}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <select
                    value={o.status}
                    onChange={(e) => handleOrderUpdate(o._id, e.target.value, o.trackingNumber)}
                    className="border border-neutral-300 rounded-lg px-2.5 py-1.5 font-bold"
                  >
                    {['Pending', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled'].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <button
                    onClick={() => handleRetriggerN8n(o._id)}
                    className="inline-flex items-center gap-1 bg-purple-600 text-white font-bold px-3 py-1.5 rounded-lg"
                  >
                    <Sparkles className="w-3.5 h-3.5" /> n8n AI Analyze
                  </button>
                  <a
                    href={o.invoiceUrl || `${getApiOrigin()}/api/orders/${o._id}/invoice-pdf`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 bg-[#D4AF37] text-black font-bold px-3 py-1.5 rounded-lg"
                  >
                    <FileText className="w-3.5 h-3.5" /> Invoice
                  </a>
                </div>
              </div>
              <div className="flex flex-wrap justify-between text-neutral-600 pt-2 border-t border-neutral-100">
                <span>Items: {o.items.map((i) => `${i.title} (×${i.quantity})`).join(', ')}</span>
                <span className="font-black text-neutral-900">PKR Rs. {Number(o.total).toLocaleString()} ({o.paymentMethod})</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 4: USERS */}
      {tab === 'users' && (
        <div className="mt-6 overflow-x-auto border border-neutral-200 rounded-2xl">
          <table className="w-full text-xs text-left">
            <thead className="bg-neutral-50 border-b border-neutral-200 font-bold">
              <tr>
                <th className="p-3">Name</th>
                <th className="p-3">Email</th>
                <th className="p-3">Phone</th>
                <th className="p-3">Role</th>
                <th className="p-3 text-right">Toggle Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-200">
              {users.map((u) => (
                <tr key={u._id}>
                  <td className="p-3 font-bold">{u.name}</td>
                  <td className="p-3">{u.email}</td>
                  <td className="p-3">{u.phone || '—'}</td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded font-bold ${u.role === 'admin' ? 'bg-black text-[#D4AF37]' : 'bg-neutral-100'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleRoleToggle(u)}
                      className="border border-neutral-300 hover:bg-neutral-100 px-3 py-1 rounded font-bold"
                    >
                      Make {u.role === 'admin' ? 'Customer' : 'Admin'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* TAB 5: INQUIRIES */}
      {tab === 'inquiries' && (
        <div className="mt-6 space-y-3">
          {inquiries.length === 0 ? (
            <p className="text-sm text-neutral-500">No contact or PPF inquiries yet.</p>
          ) : (
            inquiries.map((inq) => (
              <div key={inq._id} className="border border-neutral-200 rounded-xl p-4 text-xs bg-white">
                <div className="flex justify-between font-bold">
                  <span>{inq.name} — {inq.phone} ({inq.email})</span>
                  <span className="bg-emerald-950/10 text-amber-800 px-2 py-0.5 rounded">{inq.type}</span>
                </div>
                {inq.vehicleInfo && <p className="text-neutral-500 mt-1">Vehicle: {inq.vehicleInfo}</p>}
                <p className="mt-2 text-neutral-700">{inq.message}</p>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <form onSubmit={handleProductSave} className="bg-white rounded-2xl max-w-lg w-full p-6 relative space-y-3 max-h-[90vh] overflow-y-auto">
            <button type="button" onClick={() => setModalOpen(false)} className="absolute top-4 right-4 text-neutral-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-lg font-black">{editingId ? 'Edit Product' : 'Add New Product'}</h3>

            <input
              type="text"
              required
              placeholder="Product Title"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                required
                placeholder="Price (PKR)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
              />
              <input
                type="number"
                placeholder="Compare At Price"
                value={form.compareAtPrice}
                onChange={(e) => setForm({ ...form, compareAtPrice: e.target.value })}
                className="border border-neutral-300 rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="border border-neutral-300 rounded-lg px-2 py-2 text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
              <input
                type="text"
                placeholder="Brand"
                value={form.brand}
                onChange={(e) => setForm({ ...form, brand: e.target.value })}
                className="border border-neutral-300 rounded-lg px-3 py-2 text-xs"
              />
              <input
                type="number"
                placeholder="Stock"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                className="border border-neutral-300 rounded-lg px-3 py-2 text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-bold block mb-1">Product Image (Cloudinary Upload or URL)</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={form.images[0] || ''}
                  onChange={(e) => setForm({ ...form, images: [e.target.value] })}
                  placeholder="/images/product-placeholder.svg or https://..."
                  className="flex-1 border border-neutral-300 rounded-lg px-3 py-2 text-xs"
                />
                <label className="cursor-pointer bg-neutral-900 text-white text-xs font-bold px-3 py-2 rounded-lg flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5" /> {uploading ? '...' : 'Upload'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
              </div>
            </div>

            <textarea
              rows={3}
              placeholder="Product description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full border border-neutral-300 rounded-lg px-3 py-2 text-xs"
            />

            <button type="submit" className="w-full bg-[#D4AF37] text-black font-extrabold text-sm py-3 rounded-lg">
              {editingId ? 'Save Changes' : 'Create Product'}
            </button>
          </form>
        </div>
      )}
    </div>
  );
}