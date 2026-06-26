"use client";

import { useState } from 'react';
import API from '@/lib/api';
import Editor from '@/app/components/Editor';

export default function AddProduct() {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = await API.post('/products', {
        name,
        description,
        price
      });

      if (data.success) {
        alert("✅ Product Created! ID: " + data.data?.id);
        setName('');
        setPrice('');
        setDescription('');
      } else {
        alert("❌ Failed to save product");
      }

    } catch (err) {
      console.error(err);
      alert("❌ Error: Backend not responding");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-10 max-w-4xl mx-auto bg-gray-50 min-h-screen text-black">
      <h1 className="text-3xl font-bold mb-8 border-b pb-4">
        Admin: Add Polyester Product
      </h1>

      <form onSubmit={handleSubmit} className="space-y-6 bg-white p-6 rounded-xl shadow-md">

        <div>
          <label className="block font-semibold mb-2">Product Name</label>
          <input
            required
            placeholder="e.g. Recycled Polyester Fiber"
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Price (USD)</label>
          <input
            type="number"
            placeholder="0.00"
            className="w-full border p-3 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>

        <div>
          <label className="block font-semibold mb-2">Detailed Description</label>
          <Editor value={description} onChange={setDescription} />
        </div>

        <button
          disabled={loading}
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg transition duration-200"
        >
          {loading ? "Saving..." : "Save Product to Database"}
        </button>
      </form>
    </div>
  );
}