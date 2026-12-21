import React, { useState, useContext } from 'react';
import axios from 'axios';
import { StoreContext } from '../context/StoreContext';
import { API_URL } from '../domainConfig';

export default function CheckoutPage() {
  const { cart, setCart, user, setUser, activeStore, storeData } = useContext(StoreContext);
  const [email, setEmail] = useState(user?.email || '');
  const [billing, setBilling] = useState({ name: '', address: '', city: '', phone: '' });
  const [orderResult, setOrderResult] = useState(null);

  const sendMagicLink = async () => {
    if (!email) return alert('Enter your email');
    const res = await axios.post(`${API_URL}/auth/magic-link`, { email });
    setUser({ email, token: res.data.demo_token });
    alert(`Demo Magic Link verified! Token: ${res.data.demo_token}`);
  };

  const placeOrder = async () => {
    const res = await axios.post(`${API_URL}/checkout`, {
      email: user?.email || email,
      country_code: activeStore.country,
      currency: activeStore.currency,
      billing_address: billing,
      shipments: cart,
      payment_method: 'demo_razorpay_paypal',
    });
    setOrderResult(res.data);
    setCart([]);
  };

  if (orderResult) {
    return (
      <div className="bg-green-50 p-6 rounded text-center max-w-md mx-auto my-16">
        <h2 className="text-2xl font-bold text-green-700 mb-2">Order Confirmed!</h2>
        <p>Order No: <strong>{orderResult.order_number}</strong></p>
        <p>Total Paid: <strong>{storeData.symbol}{orderResult.grand_total}</strong></p>
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-3xl mx-auto px-4 py-10">
      <h2 className="text-2xl font-bold">Checkout ({activeStore.country})</h2>

      <div className="border p-4 rounded bg-white">
        <h3 className="font-bold mb-2">1. Login with Magic Link</h3>
        {!user ? (
          <div className="flex gap-2">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="border p-2 rounded flex-1" />
            <button onClick={sendMagicLink} className="bg-blue-600 text-white px-4 py-2 rounded">Send Magic Link</button>
          </div>
        ) : (
          <p className="text-green-600 font-semibold">Logged in as {user.email}</p>
        )}
      </div>

      {user && (
        <div className="border p-4 rounded space-y-2 bg-white">
          <h3 className="font-bold">2. Billing Address</h3>
          <input placeholder="Full Name" onChange={(e) => setBilling({ ...billing, name: e.target.value })} className="border p-2 w-full rounded" />
          <input placeholder="Street Address" onChange={(e) => setBilling({ ...billing, address: e.target.value })} className="border p-2 w-full rounded" />
          <input placeholder="City" onChange={(e) => setBilling({ ...billing, city: e.target.value })} className="border p-2 w-full rounded" />
        </div>
      )}

      {user && cart.map((s, idx) => (
        <div key={idx} className="border p-4 rounded space-y-2 bg-gray-50">
          <h3 className="font-bold">3.{idx + 1} Shipping Address for: {s.product_name} ({s.country_code})</h3>
          <p className="text-xs text-gray-600">Date: {s.delivery_date} ({s.day_type}) | Zip: {s.zipcode} | Fee: {storeData.symbol}{s.shipping_fee}</p>
          <input placeholder="Recipient Name" onChange={(e) => { const copy = [...cart]; copy[idx].recipient_name = e.target.value; setCart(copy); }} className="border p-2 w-full rounded bg-white" />
          <input placeholder="Delivery Street Address" onChange={(e) => { const copy = [...cart]; copy[idx].address_line = e.target.value; setCart(copy); }} className="border p-2 w-full rounded bg-white" />
          <input placeholder="City" onChange={(e) => { const copy = [...cart]; copy[idx].city = e.target.value; setCart(copy); }} className="border p-2 w-full rounded bg-white" />
          <textarea placeholder="Gift Card Message..." onChange={(e) => { const copy = [...cart]; copy[idx].card_message = e.target.value; setCart(copy); }} className="border p-2 w-full rounded bg-white" />
        </div>
      ))}

      {user && cart.length > 0 && (
        <button onClick={placeOrder} className="w-full bg-green-600 text-white py-3 rounded text-lg font-bold">
          Pay Now (Demo Test Mode - Razorpay / PayPal Ready)
        </button>
      )}
    </div>
  );
}
