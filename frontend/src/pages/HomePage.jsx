import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';

export default function HomePage() {
  const { storeData, activeStore } = useContext(StoreContext);
  const heroBanner = storeData.banners.find((b) => b.position === 'hero') || {
    title: 'Send Love Across Borders',
    subtitle: 'Hand-crafted flowers, gourmet gift baskets, wine & spa sets delivered fresh.',
    image_url: 'https://images.unsplash.com/photo-1563241527-3004b7be0ffd?w=1400',
    button_text: 'Shop Flowers',
    button_link: '/category/flowers',
  };

  return (
    <div className="space-y-16 pb-16">
      <section className="relative h-[420px] flex items-center justify-center text-center text-white">
        <img src={heroBanner.image_url} alt="Hero" className="absolute inset-0 w-full h-full object-cover brightness-50" />
        <div className="relative z-10 max-w-2xl px-4">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">{heroBanner.title}</h1>
          <p className="text-lg mb-6">{heroBanner.subtitle}</p>
          <Link to={heroBanner.button_link} className="bg-rose-600 hover:bg-rose-700 text-white px-6 py-3 rounded-md font-semibold">
            {heroBanner.button_text}
          </Link>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Shop by Category</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {storeData.categories.map((cat) => (
            <Link key={cat.id} to={`/category/${cat.slug}`} className="group border rounded-lg p-6 text-center hover:shadow-md transition bg-rose-50/40">
              <h3 className="font-semibold text-lg text-gray-800 group-hover:text-rose-600">{cat.name_en}</h3>
              <p className="text-xs text-gray-500 mt-1">Explore collection →</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4">
        <h2 className="text-2xl font-bold mb-6 text-gray-800">Bestselling Gifts</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
          {storeData.products.map((p) => (
            <Link key={p.id} to={`/product/${p.slug}`} className="border rounded-lg overflow-hidden hover:shadow-lg transition bg-white">
              <img src={p.image} alt={p.name_en} className="w-full h-56 object-cover" />
              <div className="p-4">
                <span className="text-xs text-rose-500 font-medium">{p.category_name}</span>
                <h3 className="font-bold text-gray-900 mt-1 truncate">{p.name_en}</h3>
                <p className="text-lg font-bold text-gray-800 mt-2">{storeData.symbol}{p.price}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 grid md:grid-cols-3 gap-6 text-center">
          <div>
            <h3 className="font-bold text-lg text-rose-400">Local Artisans in {activeStore.country}</h3>
            <p className="text-sm text-gray-300 mt-1">Delivered fresh directly by trusted local agents.</p>
          </div>
          <div>
            <h3 className="font-bold text-lg text-rose-400">Weekend Delivery</h3>
            <p className="text-sm text-gray-300 mt-1">Choose exact delivery dates including Saturday & Sunday.</p>
          </div>
          <div>
            <h3 className="font-bold text-lg text-rose-400">Multi-Address Gifting</h3>
            <p className="text-sm text-gray-300 mt-1">Send gifts to multiple friends in one single checkout.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
