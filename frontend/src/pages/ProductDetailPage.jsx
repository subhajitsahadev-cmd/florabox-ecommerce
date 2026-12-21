import React, { useEffect, useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { StoreContext } from '../context/StoreContext';
import { API_URL } from '../domainConfig';

export default function ProductDetailPage() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart, activeStore } = useContext(StoreContext);
  const [product, setProduct] = useState(null);
  const [zipcode, setZipcode] = useState('');
  const [deliveryDate, setDeliveryDate] = useState('');
  const [shippingQuote, setShippingQuote] = useState(null);

  useEffect(() => {
    axios.get(`${API_URL}/product/${slug}?currency=${activeStore.currency}`).then((res) => setProduct(res.data));
  }, [slug]);

  const checkShipping = async () => {
    if (!zipcode || !deliveryDate) return alert('Enter Zipcode and Delivery Date');
    const res = await axios.post(`${API_URL}/calculate-shipping`, {
      country_code: activeStore.country,
      agent_name: product.agent_name,
      delivery_date: deliveryDate,
      zipcode,
    });
    setShippingQuote(res.data);
  };

  const handleAdd = () => {
    if (!shippingQuote) return alert('Please check Zipcode & Delivery Date first!');
    addToCart({
      product_id: product.id,
      product_name: product.name_en,
      image: product.image,
      item_price: Number(product.price),
      quantity: 1,
      zipcode,
      delivery_date: deliveryDate,
      shipping_fee: shippingQuote.shipping_fee,
      day_type: shippingQuote.day_type,
      country_code: activeStore.country,
      recipient_name: '',
      address_line: '',
      city: '',
      card_message: '',
    });
    navigate('/cart');
  };

  if (!product) return <div className="text-center py-20">Loading...</div>;

  return (
    <div className="max-w-6xl mx-auto px-4 py-10 grid md:grid-cols-2 gap-10">
      <img src={product.image} alt={product.name_en} className="w-full rounded-lg object-cover h-[450px]" />
      <div>
        <span className="text-sm text-rose-500 font-semibold">{product.category_name}</span>
        <h1 className="text-3xl font-bold mt-1">{product.name_en}</h1>
        <p className="text-2xl font-bold text-gray-900 mt-4">{product.symbol}{product.price}</p>
        <p className="text-gray-600 mt-4">{product.description_en}</p>

        <div className="mt-6 p-4 bg-gray-50 border rounded-lg space-y-3">
          <h3 className="font-semibold">Check Delivery Availability ({activeStore.country})</h3>
          <input value={zipcode} onChange={(e) => setZipcode(e.target.value)} placeholder="Enter Zipcode" className="border p-2 w-full rounded bg-white" />
          <input type="date" value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} className="border p-2 w-full rounded bg-white" />
          <button onClick={checkShipping} className="bg-gray-900 text-white px-4 py-2 rounded w-full">Calculate Shipping</button>

          {shippingQuote && (
            <div className="bg-green-100 text-green-800 p-3 rounded text-sm">
              <strong>{shippingQuote.day_type}:</strong> Shipping Fee is {product.symbol}{shippingQuote.shipping_fee}
            </div>
          )}
        </div>

        <button onClick={handleAdd} className="mt-6 w-full bg-rose-600 hover:bg-rose-700 text-white py-3 rounded-lg font-bold text-lg">
          Add to Cart
        </button>
      </div>
    </div>
  );
}
