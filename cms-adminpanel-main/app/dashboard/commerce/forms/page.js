'use client';

import ProductInquiryWorkspace from '../../product-inquiry/workspace';

export default function CommerceFormsPage() {
  return (
    <ProductInquiryWorkspace
      initialTab="forms"
      showWorkspaceTabs={false}
      pageTitle="Commerce Popup Forms"
      pageDescription="Build quote and callback popup forms with field-level controls, category scope, option lists, defaults and activation rules."
    />
  );
}
