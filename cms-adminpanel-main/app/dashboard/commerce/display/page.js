'use client';

import ProductInquiryWorkspace from '../../product-inquiry/workspace';

export default function CommerceDisplayPage() {
  return (
    <ProductInquiryWorkspace
      initialTab="display"
      showWorkspaceTabs={false}
      pageTitle="Commerce Display Controls"
      pageDescription="Configure screenshot-style product detail presentation, CTA buttons, popup text, gallery, spec table, SEO and schema controls."
    />
  );
}
