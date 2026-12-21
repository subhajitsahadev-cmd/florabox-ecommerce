import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';
import { ShoppingBag, User } from 'lucide-react';

export default function Navbar() {
  const { storeData, cart, user, activeStore } = useContext(StoreContext);

  return (
    <header className="bg-white border-b sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link to="/" className="text-2xl font-bold text-rose-600 tracking-tight">
          {activeStore.name}
        </Link>

        <nav className="hidden md:flex space-x-6 text-sm font-medium text-gray-700">
          <Link to="/" className="hover:text-rose-600">Home</Link>
          {storeData.menus.length > 0
            ? storeData.menus.map((m) => (
                <Link key={m.id} to={m.url} className="hover:text-rose-600">{m.label}</Link>
              ))
            : storeData.categories.map((c) => (
                <Link key={c.id} to={`/category/${c.slug}`} className="hover:text-rose-600">{c.name_en}</Link>
              ))}
        </nav>

        <div className="flex items-center space-x-4">
          <Link to="/login" className="flex items-center text-sm text-gray-700 hover:text-rose-600">
            <User className="w-5 h-5 mr-1" />
            {user ? user.email.split('@')[0] : 'Login'}
          </Link>
          <Link to="/cart" className="relative flex items-center text-gray-800 hover:text-rose-600">
            <ShoppingBag className="w-5 h-5" />
            <span className="ml-1 text-xs bg-rose-600 text-white rounded-full px-1.5 py-0.5">{cart.length}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
