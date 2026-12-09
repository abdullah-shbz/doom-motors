import React, { useEffect, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, Grid2x2, Grid3x3, LayoutGrid } from 'lucide-react';
import api from '../api/axios';
import ProductCard from '../components/ProductCard';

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

export default function CollectionPage() {
  const { category } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [cols, setCols] = useState(4);
  const [sort, setSort] = useState(searchParams.get('sort') || 'featured');
  const [selectedCat, setSelectedCat] = useState(category ? decodeURIComponent(category) : 'ALL');
  const [maxPrice, setMaxPrice] = useState('');

  useEffect(() => {
    setSelectedCat(category ? decodeURIComponent(category) : 'ALL');
  }, [category]);

  useEffect(() => {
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
    params.set('limit', '48');

    api
      .get(`/products?${params.toString()}`)
      .then((res) => {
        setProducts(res.data.products || []);
        setTotal(res.data.total || 0);
      })
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [selectedCat, searchParams, sort, maxPrice]);

  const titleText =
    searchParams.get('search')
      ? `Search: "${searchParams.get('search')}"`
      : searchParams.get('dealTag')
      ? `Deal Zone: ${searchParams.get('dealTag').toUpperCase()}`
      : selectedCat === 'ALL'
      ? 'ALL CAR ACCESSORIES'
      : `${selectedCat.toUpperCase()} ACCESSORIES`;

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
              Showing {total} genuine DOOM Motors products with nationwide COD delivery.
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
              onChange={(e) => setMaxPrice(e.target.value)}
              className="border border-neutral-300 rounded-lg px-3 py-2 text-xs font-semibold"
            >
              <option value="">Any Price</option>
              <option value="1000">Under Rs. 1,000</option>
              <option value="5000">Under Rs. 5,000</option>
              <option value="20000">Under Rs. 20,000</option>
              <option value="75000">Under Rs. 75,000</option>
            </select>

            <div className="hidden md:flex items-center gap-1 border border-neutral-300 rounded-lg p-1">
              <button onClick={() => setCols(2)} className={`p-1 rounded ${cols === 2 ? 'bg-black text-white' : ''}`}>
                <Grid2x2 className="w-4 h-4" />
              </button>
              <button onClick={() => setCols(3)} className={`p-1 rounded ${cols === 3 ? 'bg-black text-white' : ''}`}>
                <Grid3x3 className="w-4 h-4" />
              </button>
              <button onClick={() => setCols(4)} className={`p-1 rounded ${cols === 4 ? 'bg-black text-white' : ''}`}>
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>

            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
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
            <button
              onClick={() => {
                setSelectedCat('ALL');
                setMaxPrice('');
                setSearchParams({});
              }}
              className="mt-4 bg-[#D4AF37] text-black text-xs font-bold px-5 py-2.5 rounded-full"
            >
              Reset Filters
            </button>
          </div>
        ) : (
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
        )}
      </div>
    </div>
  );
}
