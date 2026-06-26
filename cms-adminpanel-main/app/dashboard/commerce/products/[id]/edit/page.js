'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import API from '../../../../../../lib/api';
import { ProductForm } from '../../../../products/new/page';

export default function CommerceEditProductPage() {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    API.get(`/products/admin/item/${id}`)
      .then((response) => setProduct(response.data?.data || response.data || null))
      .catch(() => setProduct(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div className="py-24 text-center text-sm text-gray-500">Loading product...</div>;
  }

  if (!product) {
    return <div className="py-24 text-center text-sm text-red-400">Product not found.</div>;
  }

  return <ProductForm product={product} />;
}
