import React, { useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';

export default function CategoryPage() {
  const { slug } = useParams();
  const { storeData } = useContext(StoreContext);
  const filtered = storeData.products.filter((p) => p.category_slug === slug);

  return (
    <div className="max-w-7xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold capitalize mb-6">{slug.replace('-', ' ')}</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
        {filtered.map((p) => (
          <Link key={p.id} to={`/product/${p.slug}`} className="border rounded-lg overflow-hidden hover:shadow-md bg-white">
            <img src={p.image} alt={p.name_en} className="w-full h-56 object-cover" />
            <div className="p-4">
              <h3 className="font-bold text-gray-900">{p.name_en}</h3>
              <p className="text-lg font-bold text-rose-600 mt-2">{storeData.symbol}{p.price}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
