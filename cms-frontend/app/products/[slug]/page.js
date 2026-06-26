import { notFound } from 'next/navigation';
import API from '../../../lib/api';
import ProductDetailView from './ProductDetailView';

async function getProduct(slug) {
  try {
    const res = await API.get(`/products/slug/${slug}`);
    return res?.data || null;
  } catch (_) {
    return null;
  }
}

async function getProductDisplay(slug) {
  try {
    const res = await API.get(`/product-display/slug/${slug}`);
    return res?.data || null;
  } catch (_) {
    return null;
  }
}

async function getProducts() {
  try {
    const res = await API.get('/products');
    return Array.isArray(res?.data) ? res.data : [];
  } catch (_) {
    return [];
  }
}

function normalizeSpecifications(value) {
  if (!value) return {};
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch (_) {
    return {};
  }
}

function normalizeSpecRows(display, product) {
  if (Array.isArray(display?.spec_rows) && display.spec_rows.length) {
    return display.spec_rows
      .filter((row) => row?.label && row?.value !== undefined && row?.value !== null && String(row.value).trim() !== '')
      .map((row, index) => ({
        id: row.id || `spec-${index}`,
        label: row.label,
        value: String(row.value)
      }));
  }

  const specs = normalizeSpecifications(product?.specifications);
  if (product?.size_option && !specs.Size) specs.Size = product.size_option;
  if (product?.weight_option && !specs.Weight) specs.Weight = product.weight_option;

  return Object.entries(specs).map(([label, value], index) => ({
    id: `legacy-spec-${index}`,
    label,
    value: String(value ?? '')
  }));
}

function normalizeGallery(display, product) {
  if (Array.isArray(display?.gallery_items) && display.gallery_items.length) {
    return display.gallery_items
      .filter((item) => item?.image_url)
      .map((item, index) => ({
        id: item.id || `gallery-${index}`,
        image_url: item.image_url,
        alt_text: item.alt_text || product?.name || '',
        is_primary: Number(item.is_primary || 0) === 1
      }));
  }

  const legacy = Array.isArray(product?.images) ? product.images.filter((item) => item?.image_url) : [];
  const featured = product?.featured_image
    ? [{ id: 'featured-image', image_url: product.featured_image, alt_text: product?.name || '', is_primary: true }]
    : [];

  return [...featured, ...legacy.filter((item) => item.image_url !== product?.featured_image)];
}

function buildDisplayConfig(display, product) {
  return {
    price_label: display?.display_config?.price_label || 'Price',
    price_value_text: display?.display_config?.price_value_text || product?.price || '',
    moq_text: display?.display_config?.moq_text || '',
    quote_button_label: display?.display_config?.quote_button_label || 'Get Best Quote',
    callback_button_label: display?.display_config?.callback_button_label || 'Download Brochure',
    quote_popup_title: display?.display_config?.quote_popup_title || 'Tell us about your requirement',
    callback_popup_title: display?.display_config?.callback_popup_title || 'Request a quick callback',
    brochure_url: display?.display_config?.brochure_url || '/brochure.pdf',
    quick_quantities: Array.isArray(display?.display_config?.quick_quantities) ? display.display_config.quick_quantities : [],
    unit_options: Array.isArray(display?.display_config?.unit_options) ? display.display_config.unit_options : [],
    success_message_quote: display?.display_config?.success_message_quote || 'Thank you. Your quote request has been submitted.',
    success_message_callback: display?.display_config?.success_message_callback || 'Thank you. We will call you back shortly.'
  };
}

function pickRelatedProducts(products, product) {
  return products
    .filter((item) => item?.slug && item.slug !== product.slug)
    .filter((item) => {
      if (product.subcategory_id && item.subcategory_id) return String(item.subcategory_id) === String(product.subcategory_id);
      if (product.category_id && item.category_id) return String(item.category_id) === String(product.category_id);
      return true;
    })
    .slice(0, 5);
}

function normalizeDescription(value) {
  if (!value) return '';
  if (/<[a-z][\s\S]*>/i.test(value)) return value;
  return value
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
    .map((paragraph) => `<p>${paragraph.replace(/\n/g, '<br />')}</p>`)
    .join('');
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const [product, display] = await Promise.all([getProduct(slug), getProductDisplay(slug)]);

  if (!product) return { title: 'Product Not Found' };

  const seo = display?.seo?.meta;
  const openGraph = display?.seo?.open_graph;

  return {
    title: seo?.title || `${product.name} - Megatex`,
    description: seo?.description || product.meta_desc || product.short_desc || product.description || 'Product details',
    openGraph: openGraph ? {
      title: openGraph.title,
      description: openGraph.description,
      images: openGraph.image ? [openGraph.image] : [],
      type: ['website', 'article', 'book', 'profile', 'music.song', 'music.album', 'music.playlist', 'music.radio_station', 'video.movie', 'video.episode', 'video.tv_show', 'video.other'].includes(openGraph.type)
        ? openGraph.type
        : 'website'
    } : undefined
  };
}

export default async function ProductDetailPage({ params }) {
  const { slug } = await params;
  const [product, display, products] = await Promise.all([
    getProduct(slug),
    getProductDisplay(slug),
    getProducts()
  ]);

  if (!product) notFound();

  const specRows = normalizeSpecRows(display, product);
  const gallery = normalizeGallery(display, product);
  const displayConfig = buildDisplayConfig(display, product);
  const relatedProducts = pickRelatedProducts(products, product);
  const descriptionHtml = normalizeDescription(product.description || product.short_desc || '');
  const breadcrumbs = Array.isArray(display?.display_config?.breadcrumb_items)
    ? display.display_config.breadcrumb_items
    : [
        { name: 'Home', url: '/' },
        { name: 'Our Products', url: '/products' },
        ...(product.category_name ? [{ name: product.category_name, url: `/products/${product.category_slug || ''}` }] : []),
        { name: product.name, url: `/products/${product.slug}` }
      ];

  return (
    <ProductDetailView
      product={product}
      displayConfig={displayConfig}
      specRows={specRows}
      gallery={gallery}
      relatedProducts={relatedProducts}
      descriptionHtml={descriptionHtml}
      forms={display?.forms || {}}
      breadcrumbs={breadcrumbs}
    />
  );
}
