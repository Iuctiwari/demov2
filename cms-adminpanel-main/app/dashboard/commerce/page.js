'use client';

import Link from 'next/link';
import { ArrowRight, Package, Tag, Image as ImageIcon, PanelsTopLeft, FileText, MessagesSquare, Layers3, LayoutTemplate } from 'lucide-react';

const cards = [
  {
    href: '/dashboard/commerce/products',
    title: 'Products',
    description: 'Manage all products, create new items, edit existing entries and keep product tables organized.',
    icon: Package
  },
  {
    href: '/dashboard/commerce/catalog',
    title: 'Category Catalog',
    description: 'Browse products category-wise and subcategory-wise in a dedicated grouped catalog screen.',
    icon: Layers3
  },
  {
    href: '/dashboard/commerce/categories',
    title: 'Categories',
    description: 'Control parent categories and subcategories in a dedicated space without touching the old screens.',
    icon: Tag
  },
  {
    href: '/dashboard/commerce/media',
    title: 'Media Library',
    description: 'Upload and reuse gallery assets, product thumbnails and popup images from a separate module area.',
    icon: ImageIcon
  },
  {
    href: '/dashboard/commerce/mega-menus',
    title: 'Product Mega Menus',
    description: 'Build category to subcategory to product mega menus with promo panels, bindings and frontend render APIs.',
    icon: LayoutTemplate
  },
  {
    href: '/dashboard/commerce/display',
    title: 'Display Controls',
    description: 'Configure screenshot-style gallery, specification tables, CTA buttons, SEO, FAQ and schema.',
    icon: PanelsTopLeft
  },
  {
    href: '/dashboard/commerce/forms',
    title: 'Popup Forms',
    description: 'Build quote and callback forms with fully dynamic fields, placeholders, sort order and visibility.',
    icon: FileText
  },
  {
    href: '/dashboard/commerce/leads',
    title: 'Lead Center',
    description: 'Track product-wise and category-wise leads with filters, detail view, notes, export and status.',
    icon: MessagesSquare
  }
];

export default function CommerceOverviewPage() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.href}
              href={card.href}
              className="group rounded-2xl border border-white/[0.06] bg-[#1a1d27] p-5 hover:bg-[#202433] transition"
            >
              <div className="w-11 h-11 rounded-2xl bg-blue-600/15 text-blue-400 flex items-center justify-center">
                <Icon size={18} />
              </div>
              <h2 className="text-lg font-semibold text-white mt-4">{card.title}</h2>
              <p className="text-sm text-gray-500 mt-2 leading-6">{card.description}</p>
              <div className="inline-flex items-center gap-2 text-sm text-blue-400 mt-4 group-hover:text-blue-300">
                Open screen <ArrowRight size={14} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
