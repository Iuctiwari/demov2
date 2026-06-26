'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import API from '../../../../../lib/api';
import { ProductForm } from '../../new/page';

export default function EditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    API.get(`/products/admin/item/${id}`)
      .then((r) => setProduct(r.data?.data || r.data || null))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return (
    <div className="flex items-center justify-center h-64 text-gray-500 text-sm">
      Loading product...
    </div>
  );

  if (!product) return (
    <div className="flex items-center justify-center h-64 text-red-400 text-sm">
      Product not found.
    </div>
  );

  return <ProductForm product={product} />;
}
