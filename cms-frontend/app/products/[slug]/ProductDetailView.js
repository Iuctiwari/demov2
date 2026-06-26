'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import API from '../../../lib/api';
import { toAbsoluteMediaUrl } from '../../../lib/runtime-url';
import { X } from 'lucide-react';
import ProductGallery from '../../../components/product/ProductGallery';
import ProductInfo from '../../../components/product/ProductInfo';
import ProductDescription from '../../../components/product/ProductDescription';
import RelatedProducts from '../../../components/product/RelatedProducts';

function formatPrice(value) {
  const text = String(value || '').trim();
  if (!text) return 'Price on Request';
  if (text.startsWith('\u20B9') || text.startsWith('$')) return text;
  return text.includes('INR') ? text : `\u20B9${text}`;
}

function ProductInquiryModal({
  open,
  type,
  title,
  product,
  productImage,
  displayConfig,
  form,
  onClose
}) {
  const isQuote = type === 'quote';
  const initialUnit = form?.fields?.find((field) => field.field_key === 'unit')?.options?.[0] || displayConfig.unit_options?.[0] || '';
  const initialCountryCode = form?.fields?.find((field) => field.field_key === 'country_code')?.options?.[0] || '+91';

  const [state, setState] = useState({
    quantity: displayConfig.quick_quantities?.[0] || '500',
    unit: initialUnit,
    message: '',
    country_code: initialCountryCode,
    mobile_number: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setSuccess('');
    setSubmitting(false);
    setState({
      quantity: displayConfig.quick_quantities?.[0] || '500',
      unit: initialUnit,
      message: '',
      country_code: initialCountryCode,
      mobile_number: ''
    });
  }, [open, displayConfig.quick_quantities, initialCountryCode, initialUnit]);

  if (!open) return null;

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitting(true);
    setError('');

    try {
      const payload = {
        product_id: product.id,
        category_id: product.category_id,
        subcategory_id: product.subcategory_id,
        country_code: state.country_code,
        mobile_number: state.mobile_number,
      };

      if (isQuote) {
        payload.quantity = state.quantity;
        payload.unit = state.unit;
        payload.message = state.message;
      }

      const endpoint = isQuote ? '/product-inquiries/quote' : '/product-inquiries/callback';
      const res = await API.post(endpoint, payload);
      if (res?.success) {
        setSuccess(isQuote ? displayConfig.success_message_quote : displayConfig.success_message_callback);
      } else {
        setError('Unable to submit right now.');
      }
    } catch (err) {
      setError(err?.message || 'Unable to submit right now.');
    } finally {
      setSubmitting(false);
    }
  }

  const quantityChips = Array.isArray(displayConfig.quick_quantities) ? displayConfig.quick_quantities : [];
  const unitOptions = Array.isArray(displayConfig.unit_options) && displayConfig.unit_options.length ? displayConfig.unit_options : ['Unit'];

  return (
    <div className="fixed inset-0 z-[120] bg-[rgba(15,23,42,0.62)] px-4 py-8 backdrop-blur-[2px]">
      <div className="mx-auto max-w-[760px] rounded-[26px] bg-white p-5 shadow-[0_24px_70px_rgba(15,23,42,0.28)] md:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h3 className="text-[28px] font-bold tracking-[-0.04em] text-[#152334]">{title}</h3>
            <p className="mt-2 text-[14px] text-[#627387]">{isQuote ? 'Share your quantity and mobile number to get the latest price quickly.' : 'Enter your mobile number and our team will call you back shortly.'}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d8e4ef] bg-white text-[#667788] shadow-sm"
          >
            <X size={18} />
          </button>
        </div>

        <div className="rounded-[18px] border border-[#dce8f1] bg-[#fff7f6] p-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 overflow-hidden rounded-[14px] border border-[#e6d7d5] bg-white">
              <img src={productImage} alt={product.name} className="h-full w-full object-cover" />
            </div>
            <div>
              <div className="text-[17px] font-semibold text-[#172638]">{product.name}</div>
              <div className="mt-1 text-[14px] font-medium text-[#5f6e7f]">Price: {formatPrice(displayConfig.price_value_text || product.price)}</div>
            </div>
          </div>
        </div>

        {success ? (
          <div className="mt-5 rounded-[16px] border border-[#bbf7d0] bg-[#f0fdf4] px-4 py-3 text-[14px] font-medium text-[#166534]">{success}</div>
        ) : null}
        {error ? (
          <div className="mt-5 rounded-[16px] border border-[#fecaca] bg-[#fef2f2] px-4 py-3 text-[14px] font-medium text-[#b91c1c]">{error}</div>
        ) : null}

        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          {isQuote ? (
            <>
              <div className="grid gap-3 md:grid-cols-[1.1fr_0.9fr]">
                <input
                  type="number"
                  min="1"
                  value={state.quantity}
                  onChange={(event) => setState((current) => ({ ...current, quantity: event.target.value }))}
                  placeholder="Quantity"
                  className="h-13 rounded-[14px] border border-[#d6e3ee] px-4 text-[15px] text-[#1a2a3c] outline-none transition focus:border-[#1b5fae]"
                  required
                />
                <select
                  value={state.unit}
                  onChange={(event) => setState((current) => ({ ...current, unit: event.target.value }))}
                  className="h-13 rounded-[14px] border border-[#d6e3ee] px-4 text-[15px] text-[#1a2a3c] outline-none transition focus:border-[#1b5fae]"
                  required
                >
                  {unitOptions.map((option) => (
                    <option key={option} value={option}>{option}</option>
                  ))}
                </select>
              </div>

              {quantityChips.length ? (
                <div className="flex flex-wrap gap-2">
                  {quantityChips.map((chip) => (
                    <button
                      key={chip}
                      type="button"
                      onClick={() => setState((current) => ({ ...current, quantity: chip }))}
                      className={`rounded-full px-3 py-1.5 text-[13px] font-semibold transition ${String(state.quantity) === String(chip) ? 'bg-[#17843c] text-white' : 'bg-[#eef5fa] text-[#486074]'}`}
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              ) : null}

              <textarea
                value={state.message}
                onChange={(event) => setState((current) => ({ ...current, message: event.target.value }))}
                placeholder="Additional detail"
                rows={3}
                className="w-full rounded-[14px] border border-[#d6e3ee] px-4 py-3 text-[15px] text-[#1a2a3c] outline-none transition focus:border-[#1b5fae]"
              />
            </>
          ) : null}

          <div className="grid gap-3 md:grid-cols-[120px_1fr]">
            <select
              value={state.country_code}
              onChange={(event) => setState((current) => ({ ...current, country_code: event.target.value }))}
              className="h-13 rounded-[14px] border border-[#d6e3ee] px-3 text-[15px] text-[#1a2a3c] outline-none transition focus:border-[#1b5fae]"
            >
              {Array.from(new Set(['+91', initialCountryCode])).filter(Boolean).map((option) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <input
              type="tel"
              value={state.mobile_number}
              onChange={(event) => setState((current) => ({ ...current, mobile_number: event.target.value }))}
              placeholder="Mobile number"
              className="h-13 rounded-[14px] border border-[#d6e3ee] px-4 text-[15px] text-[#1a2a3c] outline-none transition focus:border-[#1b5fae]"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex h-14 w-full items-center justify-center rounded-[14px] bg-[#17843c] text-[17px] font-semibold text-white transition hover:bg-[#126f31] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? 'Submitting...' : isQuote ? 'Submit Now' : 'Request To Call Back'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default function ProductDetailView({
  product,
  displayConfig,
  specRows,
  gallery,
  relatedProducts,
  descriptionHtml,
  forms,
  breadcrumbs
}) {
  const normalizedGallery = useMemo(() => {
    const base = gallery.length ? gallery : [{ image_url: product.featured_image, alt_text: product.name }];
    return base
      .filter((item) => item?.image_url)
      .map((item, index) => ({
        id: item.id || `gallery-${index}`,
        alt_text: item.alt_text || product.name,
        image_url: toAbsoluteMediaUrl(item.image_url),
        is_primary: Boolean(item.is_primary)
      }));
  }, [gallery, product.featured_image, product.name]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [openModal, setOpenModal] = useState('');

  const activeImage = normalizedGallery[activeIndex] || normalizedGallery[0];
  const specPairs = specRows.length ? specRows : Object.entries(product.specifications || {}).map(([label, value], index) => ({ id: index, label, value }));
  const descriptionBullets = specPairs.slice(0, 8);
  const introText = product.short_desc || 'This product is designed for reliable industrial use with durable materials, clean finish, and long service life.';
  const brochureUrl = displayConfig.brochure_url || '/brochure.pdf';
  const openCallback = () => {
    if (forms?.callback) {
      setOpenModal('callback');
      return;
    }

    if (brochureUrl) {
      window.open(brochureUrl, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <>
      <div className="bg-white pb-14">
        <section className="bg-white">
          <div className="container-custom py-4">
            <div className="flex flex-wrap items-center gap-3 text-[13px] font-medium text-[#69788a]">
              {breadcrumbs.map((item, index) => (
                <div key={`${item.url}-${index}`} className="flex items-center gap-3">
                  {index > 0 ? <span className="text-[#a1afbf]">&rsaquo;</span> : null}
                  {item?.url ? (
                    <Link href={item.url} className="hover:text-[#1b5fae]">{item.name}</Link>
                  ) : (
                    <span>{item.name}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="container-custom py-4 lg:py-5">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,0.97fr)_minmax(0,1.03fr)]">
            <ProductGallery
              images={normalizedGallery}
              activeIndex={activeIndex}
              onSelect={setActiveIndex}
              onPrev={() => setActiveIndex((current) => (current === 0 ? normalizedGallery.length - 1 : current - 1))}
              onNext={() => setActiveIndex((current) => (current === normalizedGallery.length - 1 ? 0 : current + 1))}
              productName={product.name}
            />

            <ProductInfo
              product={product}
              displayConfig={displayConfig}
              specRows={specRows}
              introText={introText}
              forms={forms}
              onOpenQuote={() => setOpenModal('quote')}
              onOpenCallback={openCallback}
            />
          </div>
        </section>

        <ProductDescription
          descriptionHtml={descriptionHtml}
          introText={introText}
          bullets={descriptionBullets}
        />

        <RelatedProducts
          products={relatedProducts}
        />
      </div>

      <ProductInquiryModal
        open={openModal === 'quote'}
        type="quote"
        title={displayConfig.quote_popup_title}
        product={product}
        productImage={activeImage?.image_url || normalizedGallery[0]?.image_url}
        displayConfig={displayConfig}
        form={forms?.quote}
        onClose={() => setOpenModal('')}
      />
      <ProductInquiryModal
        open={openModal === 'callback'}
        type="callback"
        title={displayConfig.callback_popup_title}
        product={product}
        productImage={activeImage?.image_url || normalizedGallery[0]?.image_url}
        displayConfig={displayConfig}
        form={forms?.callback}
        onClose={() => setOpenModal('')}
      />
    </>
  );
}
