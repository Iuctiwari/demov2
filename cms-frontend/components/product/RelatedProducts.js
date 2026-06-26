import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { toAbsoluteMediaUrl } from '../../lib/runtime-url';

const PLACEHOLDER_IMAGE = '/uploads/banner1.png';

function formatPrice(value) {
  const text = String(value || '').trim();
  if (!text) return 'Price on Request';
  if (text.startsWith('\u20B9') || text.startsWith('$')) return text;
  return text.includes('INR') ? text : `\u20B9${text}`;
}

function Img({ src, alt, className }) {
  return <img src={src || PLACEHOLDER_IMAGE} alt={alt} className={className} />;
}

function RelatedCard({ product }) {
  const image = toAbsoluteMediaUrl(product.featured_image || product.image || product.images?.[0]?.image_url || '');
  const priceText = formatPrice(product.price);

  return (
    <article className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-gray-300 transition-all duration-200 overflow-hidden group">
      <Link href={`/products/${product.slug}`} className="block">
        <div className="aspect-square bg-gray-100 overflow-hidden">
          <Img
            src={image}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
          />
        </div>
        <div className="p-4">
          <h3 className="text-sm font-medium text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem] leading-tight mb-2">
            {product.name}
          </h3>
          <div className="flex items-center justify-between">
            {product.price ? (
              <span className="text-lg font-semibold text-gray-900">{priceText}</span>
            ) : (
              <span className="text-sm text-gray-600">Price on Request</span>
            )}
          </div>
        </div>
      </Link>
    </article>
  );
}

export default function RelatedProducts({ products = [] }) {
  return (
    <div>
      {products.length > 0 && (
        <section>
          <div className="text-center mb-10">
            <h2 className="text-2xl md:text-3xl font-medium text-gray-900 mb-3">Related Products</h2>
            <p className="text-gray-600">You might also like these products</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
              <RelatedCard key={product.id || product.slug} product={product} />
            ))}
          </div>

          <div className="text-center mt-8">
            <Link
              href="/products"
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-blue-600 hover:text-blue-700 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
            >
              View All Products
              <ArrowRight size={16} />
            </Link>
          </div>
        </section>
      )}
    </div>
  );
}
