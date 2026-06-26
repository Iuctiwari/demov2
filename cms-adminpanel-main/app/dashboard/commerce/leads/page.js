'use client';

import ProductInquiryWorkspace from '../../product-inquiry/workspace';

export default function CommerceLeadsPage() {
  return (
    <ProductInquiryWorkspace
      initialTab="leads"
      showWorkspaceTabs={false}
      pageTitle="Commerce Leads Control"
      pageDescription="Manage quote and callback leads with filters, notes, status workflows, payload snapshots, audit trail and export controls."
    />
  );
}
