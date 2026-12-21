import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';

export default function CartPage() {
  const { cart, removeFromCart, storeData } = useContext(StoreContext);
  const total = cart.reduce((sum, item) => sum + item.item_price + item.shipping_fee, 0);

  return (
    <div className="max-w-4xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-bold mb-6">Your Cart ({cart.length})</h1>
      {cart.length === 0 ? (
        <p className="text-gray-500">Your cart is empty. <Link to="/" className="text-rose-600 underline">Continue Shopping</Link></p>
      ) : (
        <div className="space-y-4">
          {cart.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between border p-4 rounded-lg bg-white">
              <div className="flex items-center space-x-4">
                <img src={item.image} alt="" className="w-16 h-16 object-cover rounded" />
                <div>
                  <h3 className="font-bold">{item.product_name}</h3>
                  <p className="text-xs text-gray-500">Date: {item.delivery_date} ({item.day_type}) | Zip: {item.zipcode}</p>
                  <p className="text-sm font-semibold">{storeData.symbol}{item.item_price} + {storeData.symbol}{item.shipping_fee} shipping</p>
                </div>
              </div>
              <button onClick={() => removeFromCart(idx)} className="text-red-500 text-sm hover:underline">Remove</button>
            </div>
          ))}
          <div className="border-t pt-4 flex justify-between items-center">
            <span className="text-xl font-bold">Total: {storeData.symbol}{total.toFixed(2)}</span>
            <Link to="/checkout" className="bg-rose-600 text-white px-6 py-3 rounded font-bold hover:bg-rose-700">
              Proceed to Checkout
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
