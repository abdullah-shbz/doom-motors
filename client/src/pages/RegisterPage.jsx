import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/account');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-16">
      <div className="border border-neutral-200 rounded-2xl p-8 bg-white shadow-sm">
        <h1 className="text-2xl font-black text-center">Create Account</h1>
        <p className="text-xs text-neutral-500 text-center mt-1">
          Track orders, download PDF invoices, and save your favorite accessories
        </p>

        {error && (
          <div className="mt-4 bg-red-50 border border-red-200 text-red-700 text-xs p-3 rounded-lg">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            type="text"
            required
            placeholder="Full Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="email"
            required
            placeholder="Email Address"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="tel"
            placeholder="Mobile / WhatsApp (e.g. 0300-1234567)"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            required
            minLength={6}
            placeholder="Password (min 6 characters)"
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            className="w-full border border-neutral-300 rounded-lg px-3.5 py-2.5 text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-[#D4AF37] hover:bg-[#E5C158] text-black font-extrabold text-sm py-3 rounded-lg transition"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-xs text-neutral-600 mt-5">
          Already have an account?{' '}
          <Link to="/login" className="font-bold text-emerald-900 hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
