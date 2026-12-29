import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import {
  SlidersHorizontal,
  Grid2x2,
  Grid3x3,
  LayoutGrid,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

const PAGE_LIMIT = 48;

const CATEGORIES = [
  'ALL',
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

export default function CollectionPage() {
  const { category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const currentPage = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [cols, setCols] = useState(4);
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [selectedCat, setSelectedCat] = useState(category ? decodeURIComponent(category) : 'ALL');
  const [maxPrice, setMaxPrice] = useState('');
  const [jumpPage, setJumpPage] = useState('');

  useEffect(() => {
    setSelectedCat(category ? decodeURIComponent(category) : 'ALL');
  }, [category]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const params = new URLSearchParams();
    if (selectedCat && selectedCat !== 'ALL') params.set('category', selectedCat);
    if (searchParams.get('search')) params.set('search', searchParams.get('search'));
    if (searchParams.get('dealTag')) params.set('dealTag', searchParams.get('dealTag'));
    if (searchParams.get('flashSale')) params.set('flashSale', searchParams.get('flashSale'));
    if (searchParams.get('bestSeller')) params.set('bestSeller', searchParams.get('bestSeller'));
    if (searchParams.get('brand')) params.set('brand', searchParams.get('brand'));
    if (searchParams.get('make')) params.set('make', searchParams.get('make'));
    if (searchParams.get('model')) params.set('model', searchParams.get('model'));
    if (searchParams.get('year')) params.set('year', searchParams.get('year'));
    if (maxPrice) params.set('maxPrice', maxPrice);
    params.set('sort', sort);
    params.set('page', String(currentPage));
    params.set('limit', String(PAGE_LIMIT));

    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        if (cancelled) return;
        setProducts(res.data.products || []);
        setTotal(res.data.total || 0);
        setPages(res.data.pages || 1);
      })
      .catch(() => {
        if (cancelled) return;
        setProducts([]);
        setTotal(0);
        setPages(1);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [selectedCat, searchParams, sort, maxPrice, currentPage]);

  const goToPage = (nextPage) => {
    const target = Math.max(1, Math.min(nextPage, pages || 1));
    const next = new URLSearchParams(searchParams);
    if (target === 1) {
      next.delete('page');
    } else {
      next.set('page', String(target));
    }
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetPageParam = () => {
    if (!searchParams.has('page')) return;
    const next = new URLSearchParams(searchParams);
    next.delete('page');
    setSearchParams(next);
  };

  const handleJumpSubmit = (e) => {
    e.preventDefault();
    const num = parseInt(jumpPage, 10);
    if (!Number.isNaN(num)) {
      goToPage(num);
      setJumpPage('');
    }
  };

  const titleText =
    searchParams.get('search')
      ? `Search: "${searchParams.get('search')}"`
      : searchParams.get('dealTag')
      ? `Deal Zone: ${searchParams.get('dealTag').toUpperCase()}`
      : selectedCat === 'ALL'
      ? 'ALL CAR ACCESSORIES'
      : `${selectedCat.toUpperCase()} ACCESSORIES`;

  const startItem = total === 0 ? 0 : (currentPage - 1) * PAGE_LIMIT + 1;
  const endItem = Math.min(currentPage * PAGE_LIMIT, total);
  const pageItems = getPageRange(currentPage, pages);

  return (
    <div>
      {/* Signature Lime-Green Category Banner (matches screenshots p.43, 58, 68) */}
      <section className="collection-lime py-10 sm:py-14 px-4 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-neutral-900/75">
              ALL CAR ACCESSORIES
            </p>
            <h1 className="text-3xl sm:text-5xl font-black text-neutral-950 mt-1">
              {titleText}
            </h1>
            <p className="text-xs sm:text-sm font-medium text-neutral-900/80 mt-2">
              Showing {total.toLocaleString()} genuine DOOM Motors products with nationwide COD delivery.
            </p>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 lg:px-8 py-8">
        {/* Filter & Sort Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-neutral-200">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-neutral-700 mr-2">
              <SlidersHorizontal className="w-4 h-4" /> Filter:
            </span>
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => {
                  setSelectedCat(c);
                  setSearchParams({});
                }}
                className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                  selectedCat === c
                    ? 'bg-[#111111] text-[#D4AF37]'
                    : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <select
              value={maxPrice}
              onChange={(e) => {
                setMaxPrice(e.target.value);
                resetPageParam();
              }}
              className="border border-neutral-300 rounded-lg px-3 py-2 text-xs font-semibold"
            >
              <option value="">Any Price</option>
              <option value="1000">Under Rs. 1,000</option>
              <option value="5000">Under Rs. 5,000</option>
              <option value="20000">Under Rs. 20,000</option>
              <option value="75000">Under Rs. 75,000</option>
            </select>

            <div className="hidden md:flex items-center gap-1 border border-neutral-300 rounded-lg p-1">
              <button
                type="button"
                onClick={() => setCols(2)}
                className={`p-1 rounded ${cols === 2 ? 'bg-black text-white' : ''}`}
              >
                <Grid2x2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCols(3)}
                className={`p-1 rounded ${cols === 3 ? 'bg-black text-white' : ''}`}
              >
                <Grid3x3 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCols(4)}
                className={`p-1 rounded ${cols === 4 ? 'bg-black text-white' : ''}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                resetPageParam();
              }}
              className="border border-neutral-300 rounded-lg px-3 py-2 text-xs font-semibold"
            >
              <option value="featured">Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="newest">Newest Arrivals</option>
              <option value="rating">Top Rated</option>
            </select>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="py-20 text-center text-neutral-500 text-sm">Loading catalog...</div>
        ) : products.length === 0 ? (
          <div className="py-20 text-center">
            <p className="text-neutral-600 font-semibold">No products matched your filters.</p>
            <div className="mt-4 flex items-center justify-center gap-3">
              {currentPage > 1 && (
                <button
                  type="button"
                  onClick={() => goToPage(1)}
                  className="bg-[#111111] text-[#D4AF37] text-xs font-bold px-5 py-2.5 rounded-full"
                >
                  Go to Page 1
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setSelectedCat('ALL');
                  setMaxPrice('');
                  setSearchParams({});
                }}
                className="bg-[#D4AF37] text-black text-xs font-bold px-5 py-2.5 rounded-full"
              >
                Reset Filters
              </button>
            </div>
          </div>
        ) : (
          <>
            <div
              className={`mt-6 grid gap-4 ${
                cols === 2
                  ? 'grid-cols-2'
                  : cols === 3
                  ? 'grid-cols-2 md:grid-cols-3'
                  : 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4'
              }`}
            >
              {products.map((p) => (
                <ProductCard key={p._id} product={p} />
              ))}
            </div>

            {/* Pagination Bar */}
            {pages > 1 && (
              <div className="mt-10 pt-6 border-t border-neutral-200 flex flex-col items-center gap-4">
                <p className="text-xs font-semibold text-neutral-600">
                  Showing {startItem.toLocaleString()}–{endItem.toLocaleString()} of{' '}
                  {total.toLocaleString()} products · Page {currentPage} of {pages}
                </p>

                <div className="flex flex-wrap items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={currentPage <= 1}
                    onClick={() => goToPage(currentPage - 1)}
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
                        onClick={() => goToPage(item)}
                        className={`min-w-[36px] h-9 px-3 rounded-lg border text-xs font-bold transition ${
                          item === currentPage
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
                    disabled={currentPage >= pages}
                    onClick={() => goToPage(currentPage + 1)}
                    className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-neutral-300 text-xs font-bold text-neutral-800 hover:bg-neutral-100 disabled:opacity-40 disabled:cursor-not-allowed transition"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
                  <label htmlFor="jump-page" className="text-xs font-semibold text-neutral-500">
                    Jump to page:
                  </label>
                  <input
                    id="jump-page"
                    type="number"
                    min={1}
                    max={pages}
                    value={jumpPage}
                    onChange={(e) => setJumpPage(e.target.value)}
                    placeholder={`1–${pages}`}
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
          </>
        )}
      </div>
    </div>
  );
}