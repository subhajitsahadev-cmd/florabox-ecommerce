import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { activeStore, API_URL } from './domainConfig';

export default function App() {
  const [products, setProducts] = useState([]);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [zipcode, setZipcode] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [shippingQuote, setShippingQuote] = useState(null);

  // Cart / Multiple Shipments
  const [shipments, setShipments] = useState([]);
  const [step, setStep] = useState('shop'); // shop | checkout | success

  // Checkout states
  const [email, setEmail] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [billing, setBilling] = useState({ name: '', address: '', city: '', phone: '' });
  const [orderResult, setOrderResult] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/products?currency=${activeStore.currency}`)
      .then(res => setProducts(res.data));
  }, []);

  const checkShipping = async () => {
    if (!zipcode || !deliveryDate) return alert('Enter Zipcode and Delivery Date');
    const res = await axios.post(`${API_URL}/calculate-shipping`, {
      country_code: activeStore.country,
      agent_name: selectedProduct.agent_name,
      delivery_date: deliveryDate,
      zipcode
    });
    setShippingQuote(res.data);
  };

  const addToCart = () => {
    if (!shippingQuote) return alert('Please check zipcode & delivery date first!');
    setShipments([...shipments, {
      product_id: selectedProduct.id,
      product_name: selectedProduct.name_en,
      item_price: Number(selectedProduct.price),
      quantity: 1,
      zipcode,
      delivery_date: deliveryDate,
      shipping_fee: shippingQuote.shipping_fee,
      day_type: shippingQuote.day_type,
      country_code: activeStore.country,
      recipient_name: '',
      address_line: '',
      city: '',
      card_message: ''
    }]);
    setSelectedProduct(null);
    setShippingQuote(null);
    setStep('checkout');
  };

  const sendMagicLink = async () => {
    if (!email) return alert('Enter your email');
    const res = await axios.post(`${API_URL}/auth/magic-link`, { email });
    alert(`Demo Magic Link verified! Token: ${res.data.demo_token}`);
    setIsLoggedIn(true);
  };

  const placeOrder = async () => {
    const res = await axios.post(`${API_URL}/checkout`, {
      email,
      country_code: activeStore.country,
      currency: activeStore.currency,
      billing_address: billing,
      shipments,
      payment_method: 'demo_razorpay_paypal'
    });
    setOrderResult(res.data);
    setStep('success');
  };

  return (
    <div className="max-w-6xl mx-auto p-6 font-sans">
      <header className="flex justify-between items-center border-b pb-4 mb-6">
        <h1 className="text-2xl font-bold text-rose-600">{activeStore.name} ({activeStore.country})</h1>
        <button onClick={() => setStep('checkout')} className="bg-gray-900 text-white px-4 py-2 rounded">
          Cart ({shipments.length})
        </button>
      </header>

      {/* SHOP VIEW */}
      {step === 'shop' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {products.map(p => (
            <div key={p.id} className="border rounded-lg overflow-hidden shadow-sm">
              <img src={p.image} alt={p.name_en} className="w-full h-48 object-cover" />
              <div className="p-4">
                <span className="text-xs text-rose-500 font-semibold">{p.category}</span>
                <h2 className="font-bold text-lg">{p.name_en}</h2>
                <p className="text-gray-700 font-semibold my-2">{activeStore.symbol}{p.price}</p>
                <button
                  onClick={() => setSelectedProduct(p)}
                  className="w-full bg-rose-600 text-white py-2 rounded hover:bg-rose-700">
                  Select Delivery Date
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* PRODUCT DETAIL MODAL (Zipcode & Delivery Date) */}
      {selectedProduct && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white p-6 rounded-lg max-w-md w-full">
            <h2 className="text-xl font-bold mb-2">{selectedProduct.name_en}</h2>
            <p className="text-sm text-gray-500 mb-4">Fulfilled by: {selectedProduct.agent_name}</p>

            <label className="block text-sm font-medium">Delivery Zipcode ({activeStore.country})</label>
            <input value={zipcode} onChange={e => setZipcode(e.target.value)} className="border w-full p-2 rounded mb-3" placeholder="e.g. 10001" />

            <label className="block text-sm font-medium">Delivery Date</label>
            <input type="date" value={deliveryDate} onChange={e => setDeliveryDate(e.target.value)} className="border w-full p-2 rounded mb-3" />

            <button onClick={checkShipping} className="bg-gray-800 text-white px-4 py-2 rounded w-full mb-3">
              Check Shipping Cost
            </button>

            {shippingQuote && (
              <div className="bg-green-50 p-3 rounded mb-3 text-sm">
                <strong>{shippingQuote.day_type}</strong> — Shipping Fee: {activeStore.symbol}{shippingQuote.shipping_fee}
              </div>
            )}

            <div className="flex gap-2">
              <button onClick={addToCart} className="bg-rose-600 text-white px-4 py-2 rounded flex-1">Add to Checkout</button>
              <button onClick={() => setSelectedProduct(null)} className="border px-4 py-2 rounded">Cancel</button>
            </div>
          </div>
        </div>
      )}

      {/* CHECKOUT FLOW */}
      {step === 'checkout' && (
        <div className="space-y-6 max-w-3xl mx-auto">
          <h2 className="text-2xl font-bold">Checkout ({activeStore.country})</h2>

          {/* Step 1: Magic Link Login */}
          <div className="border p-4 rounded">
            <h3 className="font-bold mb-2">1. Login with Magic Link</h3>
            {!isLoggedIn ? (
              <div className="flex gap-2">
                <input value={email} onChange={e => setEmail(e.target.value)} placeholder="your@email.com" className="border p-2 rounded flex-1" />
                <button onClick={sendMagicLink} className="bg-blue-600 text-white px-4 py-2 rounded">Send Magic Link</button>
              </div>
            ) : (
              <p className="text-green-600 font-semibold">Logged in as {email}</p>
            )}
          </div>

          {/* Step 2: Billing Address */}
          {isLoggedIn && (
            <div className="border p-4 rounded space-y-2">
              <h3 className="font-bold">2. Billing Address</h3>
              <input placeholder="Full Name" onChange={e => setBilling({...billing, name: e.target.value})} className="border p-2 w-full rounded" />
              <input placeholder="Street Address" onChange={e => setBilling({...billing, address: e.target.value})} className="border p-2 w-full rounded" />
              <input placeholder="City" onChange={e => setBilling({...billing, city: e.target.value})} className="border p-2 w-full rounded" />
            </div>
          )}

          {/* Step 3: Multiple Shipping Addresses & Card Message */}
          {isLoggedIn && shipments.map((s, idx) => (
            <div key={idx} className="border p-4 rounded space-y-2 bg-gray-50">
              <h3 className="font-bold">3.{idx + 1} Shipping Address for: {s.product_name} ({s.country_code})</h3>
              <p className="text-xs text-gray-600">Date: {s.delivery_date} ({s.day_type}) | Zip: {s.zipcode} | Fee: {activeStore.symbol}{s.shipping_fee}</p>
              <input placeholder="Recipient Name" onChange={e => { const copy = [...shipments]; copy[idx].recipient_name = e.target.value; setShipments(copy); }} className="border p-2 w-full rounded bg-white" />
              <input placeholder="Delivery Street Address" onChange={e => { const copy = [...shipments]; copy[idx].address_line = e.target.value; setShipments(copy); }} className="border p-2 w-full rounded bg-white" />
              <input placeholder="City" onChange={e => { const copy = [...shipments]; copy[idx].city = e.target.value; setShipments(copy); }} className="border p-2 w-full rounded bg-white" />
              <textarea placeholder="Gift Card Message..." onChange={e => { const copy = [...shipments]; copy[idx].card_message = e.target.value; setShipments(copy); }} className="border p-2 w-full rounded bg-white" />
            </div>
          ))}

          {/* Step 4: Payment Gateway (Demo Mode) */}
          {isLoggedIn && shipments.length > 0 && (
            <button onClick={placeOrder} className="w-full bg-green-600 text-white py-3 rounded text-lg font-bold">
              Pay Now (Demo Test Mode - Razorpay / PayPal Ready)
            </button>
          )}
        </div>
      )}

      {/* ORDER SUCCESS */}
      {step === 'success' && orderResult && (
        <div className="bg-green-50 p-6 rounded text-center max-w-md mx-auto">
          <h2 className="text-2xl font-bold text-green-700 mb-2">Order Confirmed!</h2>
          <p>Order No: <strong>{orderResult.order_number}</strong></p>
          <p>Total Paid: <strong>{activeStore.symbol}{orderResult.grand_total}</strong></p>
        </div>
      )}
    </div>
  );
}