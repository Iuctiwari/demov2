import API from '../../lib/api';
import Link from 'next/link';
import { toAbsoluteMediaUrl } from '../../lib/runtime-url';

const FALLBACK_IMAGE = '/uploads/banner1.png';
const IMG = (url) => toAbsoluteMediaUrl(url) || FALLBACK_IMAGE;

function formatPrice(value) {
  const text = String(value || '').trim();
  if (!text) return 'Price on Request';
  if (text.startsWith('\u20B9') || text.startsWith('$')) return text;
  return text.includes('INR') ? text : `\u20B9${text}`;
}

async function getData() {
  const [productsRes, categoriesRes] = await Promise.allSettled([
    API.get('/products'),
    API.get('/categories'),
  ]);

  return {
    products: productsRes.value?.data || [],
    categories: categoriesRes.value?.data || [],
  };
}

export const metadata = { title: 'Products - Polyester Company' };

function StarRow({ rating = 4.8, count = 126 }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex items-center gap-0.5">
        {Array.from({ length: 5 }).map((_, i) => (
          <svg key={i} viewBox="0 0 20 20" className="h-3.5 w-3.5 fill-[#f59e0b]">
            <path d="M10 1.75l2.35 4.77 5.27.77-3.81 3.71.9 5.25L10 13.78l-4.71 2.47.9-5.25-3.81-3.71 5.27-.77L10 1.75z" />
          </svg>
        ))}
      </div>
      <span className="text-xs text-gray-500">{rating} ({count} reviews)</span>
    </div>
  );
}

function HeartButton() {
  return (
    <button
      aria-label="Add to wishlist"
      className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-white shadow flex items-center justify-center hover:bg-red-50 transition-colors"
    >
      <svg viewBox="0 0 24 24" className="h-4 w-4 stroke-gray-400 fill-none hover:stroke-red-400" strokeWidth="2">
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      </svg>
    </button>
  );
}

// Category icon map — falls back to a generic bag icon
const CATEGORY_ICONS = {
  default: (
    <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
      <line x1="3" y1="6" x2="21" y2="6" />
      <path d="M16 10a4 4 0 01-8 0" />
    </svg>
  ),
};

function CategoryIcon({ name }) {
  return CATEGORY_ICONS[name] || CATEGORY_ICONS.default;
}

const FEATURES = [
  {
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#1d4ed8" strokeWidth="1.8">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <polyline points="9 12 11 14 15 10" />
      </svg>
    ),
    title: 'High Quality',
    subtitle: 'Premium quality products',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#1d4ed8" strokeWidth="1.8">
        <rect x="1" y="3" width="15" height="13" rx="1" />
        <path d="M16 8h4l3 3v5h-7V8z" />
        <circle cx="5.5" cy="18.5" r="2.5" />
        <circle cx="18.5" cy="18.5" r="2.5" />
      </svg>
    ),
    title: 'Fast Delivery',
    subtitle: 'On-time, every time',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#1d4ed8" strokeWidth="1.8">
        <path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07A19.5 19.5 0 013.07 9.81 19.79 19.79 0 01.01 1.18 2 2 0 012 0h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L6.09 7.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z" />
      </svg>
    ),
    title: '24/7 Support',
    subtitle: 'We are here to help',
  },
  {
    icon: (
      <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="#1d4ed8" strokeWidth="1.8">
        <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 00-3-3.87" />
        <path d="M16 3.13a4 4 0 010 7.75" />
      </svg>
    ),
    title: 'Trusted by 2,500+',
    subtitle: 'Happy customers',
  },
];

function ProductCard({ product, isBestSeller }) {
  const productImage = product.featured_image || product.images?.[0]?.image_url || '';
  const imageSrc = IMG(productImage);

  return (
    <article className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-blue-200 transition-all duration-200 overflow-hidden group">
      <div className="relative">
        <Link href={`/products/${product.slug}`} className="block">
          <div className="aspect-[4/3] bg-gray-100 overflow-hidden">
            <img
              src={imageSrc}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            />
          </div>
        </Link>

        {isBestSeller && (
          <span className="absolute top-3 left-3 z-10 bg-[#f59e0b] text-white text-xs font-semibold px-2.5 py-1 rounded-md shadow">
            Best Seller
          </span>
        )}
        <HeartButton />
      </div>

      <div className="p-4">
        <Link href={`/products/${product.slug}`}>
          <h3 className="text-sm font-semibold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2 min-h-[2.5rem] leading-snug mb-1">
            {product.name}
          </h3>
        </Link>

        {product.category_name && (
          <p className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">
            {product.category_name}
          </p>
        )}

        <div className="mb-3">
          <StarRow />
        </div>

        <div className="flex items-center justify-between mb-3">
          {product.price ? (
            <span className="text-xl font-bold text-gray-900">
              {formatPrice(product.price)}
              <span className="text-xs font-normal text-gray-400 ml-1">/ sq ft</span>
            </span>
          ) : (
            <span className="text-sm text-gray-500">Price on Request</span>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="flex items-center justify-center gap-2 w-full border border-blue-600 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg py-2 text-sm font-medium transition-colors duration-200"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="9" cy="21" r="1" />
            <circle cx="20" cy="21" r="1" />
            <path d="M1 1h4l2.68 13.39a2 2 0 002 1.61h9.72a2 2 0 002-1.61L23 6H6" />
          </svg>
          View Details
        </Link>
      </div>
    </article>
  );
}

export default async function ProductsPage() {
  const data = await getData();
  const products = data.products || [];
  const categories = data.categories || [];

  return (
    <div className="min-h-screen bg-white">
      {/* Hero header */}
      <div className="bg-gradient-to-b from-blue-50 to-white border-b border-gray-100">
        <div className="max-w-6xl mx-auto px-4 py-14 md:px-8 text-center">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">Our Products</h1>
          <p className="text-base text-gray-500 max-w-xl mx-auto leading-relaxed">
            Discover our comprehensive range of high-quality products designed for various industrial and commercial applications.
          </p>
        </div>
      </div>

      {/* Category filter tabs */}
      {categories.length > 0 && (
        <div className="max-w-6xl mx-auto px-4 md:px-8 pt-8">
          <div className="flex flex-wrap gap-3 justify-center">
            {categories.map((cat, i) => (
              <button
                key={cat.id || i}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full border text-sm font-medium transition-all duration-200
                  ${i === 0
                    ? 'border-blue-600 text-blue-600 bg-blue-50 shadow-sm'
                    : 'border-gray-200 text-gray-600 hover:border-blue-400 hover:text-blue-600 bg-white'
                  }`}
              >
                <CategoryIcon name={cat.name} />
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Product grid */}
      <div className="max-w-6xl mx-auto px-4 py-10 md:px-8">
        {products.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((product, idx) => (
              <ProductCard key={product.id} product={product} isBestSeller={idx === 0} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 text-gray-400 text-lg">
            No products available at the moment.
          </div>
        )}
      </div>

      {/* Features footer strip */}
      <div className="border-t border-gray-100 bg-white">
        <div className="max-w-6xl mx-auto px-4 py-10 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {FEATURES.map((f, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="flex-shrink-0 w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                  {f.icon}
                </div>
                <div>
                  <p className="text-sm font-semibold text-gray-900">{f.title}</p>
                  <p className="text-xs text-gray-500">{f.subtitle}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}