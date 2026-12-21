import React, { useState, useContext } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { StoreContext } from '../context/StoreContext';
import { API_URL } from '../domainConfig';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const { setUser } = useContext(StoreContext);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    const res = await axios.post(`${API_URL}/auth/magic-link`, { email });
    setUser({ email, token: res.data.demo_token });
    alert(`Magic Link verified! Logged in as ${email}`);
    navigate('/');
  };

  return (
    <div className="max-w-md mx-auto my-20 p-6 border rounded-lg bg-white shadow-sm">
      <h1 className="text-2xl font-bold mb-4 text-center">Login with Magic Link</h1>
      <form onSubmit={handleLogin} className="space-y-4">
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Enter your email" className="border p-3 w-full rounded" />
        <button type="submit" className="w-full bg-rose-600 text-white py-3 rounded font-bold hover:bg-rose-700">
          Send Magic Link
        </button>
      </form>
    </div>
  );
}
