'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, Package, Tag, Image as ImageIcon, PanelsTopLeft, FileText, MessagesSquare, Layers3, LayoutTemplate } from 'lucide-react';

const commerceLinks = [
  { href: '/dashboard/commerce', label: 'Overview', icon: LayoutGrid },
  { href: '/dashboard/commerce/products', label: 'Products', icon: Package },
  { href: '/dashboard/commerce/catalog', label: 'Category Catalog', icon: Layers3 },
  { href: '/dashboard/commerce/categories', label: 'Categories', icon: Tag },
  { href: '/dashboard/commerce/media', label: 'Media', icon: ImageIcon },
  { href: '/dashboard/commerce/mega-menus', label: 'Mega Menus', icon: LayoutTemplate },
  { href: '/dashboard/commerce/display', label: 'Display', icon: PanelsTopLeft },
  { href: '/dashboard/commerce/forms', label: 'Forms', icon: FileText },
  { href: '/dashboard/commerce/leads', label: 'Leads', icon: MessagesSquare }
];

export default function CommerceLayout({ children }) {
  const pathname = usePathname();

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-white">Commerce Suite</h1>
            <p className="text-sm text-gray-500 mt-1">
              Separate WooCommerce-style module for products, categories, media, inquiry display, forms and leads.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {commerceLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`inline-flex items-center gap-2 px-3 py-2 rounded-xl text-sm transition ${
                    active ? 'bg-blue-600 text-white' : 'text-gray-300 hover:text-white hover:bg-white/[0.05]'
                  }`}
                >
                  <Icon size={14} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
      {children}
    </div>
  );
}
