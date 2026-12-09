import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="border border-neutral-200 rounded-2xl p-8 bg-white shadow-sm">
        <h1 className="text-2xl font-black text-center">Sign In to DOOM Motors</h1>
        <p className="text-xs text-neutral-500 text-center mt-1">
          Access your orders, PDF invoices, wishlist, or Admin panel
        </p>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="text-xs font-bold block mb-1">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="text-xs font-bold block mb-1">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#111111] hover:bg-neutral-800 text-[#D4AF37] font-extrabold text-sm py-3 rounded-lg transition"
          >
            {loading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <div className="mt-5 p-3.5 rounded-xl bg-slate-100 border border-emerald-900/25 text-[11px] text-neutral-700 space-y-1">
          <p className="font-bold text-neutral-900">Seeded Demo Accounts:</p>
          <p>Admin: <code className="font-mono">admin@sehgalmotors.pk</code> / <code className="font-mono">Admin@12345</code></p>
          <p>Customer: <code className="font-mono">customer@sehgalmotors.pk</code> / <code className="font-mono">Customer@12345</code></p>
        </div>

        <p className="text-center text-xs text-neutral-600 mt-5">
          New customer?{' '}
          <Link to="/register" className="font-bold text-emerald-900 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}
