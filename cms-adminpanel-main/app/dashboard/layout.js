'use client';
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useTheme } from '../../lib/theme';
import {
  LayoutDashboard, Package, Tag, FileText, Image,
  Menu, Settings, LogOut, Newspaper, MessageSquare,
  Star, Briefcase, Sliders, Globe, Search, Film,
  ChevronLeft, Bell, X, Sun, Moon, PanelsTopLeft, Store
} from 'lucide-react';

const navGroups = [
  { group: 'Main', items: [
    { label: 'Dashboard',   href: '/dashboard',              icon: LayoutDashboard },
  ]},
  { group: 'Content', items: [
    { label: 'Pages',       href: '/dashboard/pages',        icon: FileText },
    { label: 'Blogs',       href: '/dashboard/blogs',        icon: Newspaper },
    { label: 'Sliders',     href: '/dashboard/sliders',      icon: Sliders },
    { label: 'Gallery',     href: '/dashboard/gallery',      icon: Film },
    { label: 'Portfolio',   href: '/dashboard/portfolio',    icon: Globe },
  ]},
  { group: 'Products', items: [
    { label: 'Products',    href: '/dashboard/products',     icon: Package },
    { label: 'Categories',  href: '/dashboard/categories',   icon: Tag },
    { label: 'Subcategories', href: '/dashboard/subcategories', icon: Tag },
    { label: 'Inquiry Control', href: '/dashboard/product-inquiry', icon: PanelsTopLeft },
  ]},
  { group: 'Commerce', items: [
    { label: 'Commerce Suite', href: '/dashboard/commerce', icon: Store },
  ]},
  { group: 'Business', items: [
    { label: 'Services',    href: '/dashboard/services',     icon: Briefcase },
    { label: 'Testimonials',href: '/dashboard/testimonials', icon: Star },
    { label: 'Inquiries',   href: '/dashboard/inquiries',    icon: MessageSquare },
  ]},
  { group: 'Site', items: [
    { label: 'Menus',       href: '/dashboard/menus',        icon: Menu },
    { label: 'Media',       href: '/dashboard/media',        icon: Image },
    { label: 'SEO',         href: '/dashboard/seo',          icon: Search },
    { label: 'Settings',    href: '/dashboard/settings',     icon: Settings },
  ]},
];

export default function DashboardLayout({ children }) {
  const router    = useRouter();
  const pathname  = usePathname();
  const { theme, toggle } = useTheme();
  const [user, setUser]           = useState(null);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobile]   = useState(false);
  const isLight = theme === 'light';
  const hoverBg = isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.08)';
  const sidebarStyles = {
    backgroundColor: 'var(--bg-sidebar)',
    borderRight: '1px solid var(--border)',
  };
  const mobileSidebarStyles = {
    backgroundColor: 'var(--bg-sidebar)',
  };
  const labelColor = 'var(--text-muted)';
  const userRoleColor = isLight ? 'var(--text-muted)' : 'rgba(255,255,255,0.55)';

  useEffect(() => {
    const token = localStorage.getItem('token');
    const u     = localStorage.getItem('user');
    if (!token) { router.push('/login'); return; }
    if (u) setUser(JSON.parse(u));
  }, []);

  const logout = () => { localStorage.clear(); router.push('/login'); };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className="flex items-center justify-between px-4 py-5" style={{borderBottom:'1px solid var(--border)'}}>
        {!collapsed && (
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center shadow">
              <span className="text-white font-black text-xs">P</span>
            </div>
            <div>
              <p className="text-white font-bold text-sm leading-none">Polyester</p>
              <p className="text-blue-300 text-xs leading-none mt-0.5">CMS Admin</p>
            </div>
          </div>
        )}
        {collapsed && (
          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center mx-auto shadow">
            <span className="text-white font-black text-xs">P</span>
          </div>
        )}
        <button onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex text-gray-400 hover:text-white p-1 rounded-md transition"
          style={{background:'transparent'}}>
          <ChevronLeft size={15} className={`transition-transform ${collapsed ? 'rotate-180' : ''}`} />
        </button>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-5">
        {navGroups.map(group => (
          <div key={group.group}>
            {!collapsed && (
              <p className="text-xs font-semibold uppercase tracking-widest px-3 mb-1.5" style={{color: labelColor}}>
                {group.group}
              </p>
            )}
            <div className="space-y-0.5">
              {group.items.map(item => {
                const Icon   = item.icon;
                const active = pathname === item.href || pathname.startsWith(item.href + '/');
                return (
                  <Link key={item.href} href={item.href} onClick={() => setMobile(false)}
                    className={`flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-all
                      ${active ? 'bg-blue-600 text-white shadow-md' : 'text-gray-400 hover:text-white'}`}
                    style={!active ? {background:'transparent'} : {}}
                    onMouseEnter={e => { if (!active) e.currentTarget.style.background = hoverBg; }}
                    onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                    title={collapsed ? item.label : ''}>
                    <Icon size={15} className="flex-shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                    {active && !collapsed && <span className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-300" />}
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="p-3" style={{borderTop:'1px solid var(--border)'}}>
        {!collapsed && user && (
          <div className="flex items-center gap-2.5 px-2 py-2 mb-1">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center flex-shrink-0">
              <span className="text-white text-xs font-bold">{user.name?.[0]}</span>
            </div>
            <div className="min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user.name}</p>
              <p className="text-xs truncate" style={{color: userRoleColor}}>{user.role}</p>
            </div>
          </div>
        )}
        <button onClick={logout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm w-full transition-all text-gray-400 hover:text-red-400"
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.1)'}
          onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
          <LogOut size={15} className="flex-shrink-0" />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen overflow-hidden" style={{backgroundColor:'var(--bg-base)'}}>

      {/* Desktop sidebar — always dark */}
      <aside className={`hidden md:flex flex-col flex-shrink-0 ${collapsed ? 'w-[60px]' : 'w-56'} transition-all duration-300`}
        style={sidebarStyles}>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setMobile(false)} />
          <aside className="relative w-56 flex flex-col z-10" style={mobileSidebarStyles}>
            <SidebarContent />
          </aside>
          <button onClick={() => setMobile(false)} className="absolute top-4 right-4 text-white"><X size={20} /></button>
        </div>
      )}

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden">

        {/* Topbar */}
        <header className="flex-shrink-0 h-14 px-5 flex items-center justify-between t-card border-b"
          style={{backgroundColor:'var(--bg-card)', borderColor:'var(--border)'}}>
          <button onClick={() => setMobile(true)} className="md:hidden p-1 t-secondary">
            <Menu size={18} />
          </button>

          <div className="hidden md:flex items-center gap-2 text-sm t-secondary">
            <span>Admin</span><span>/</span>
            <span className="t-primary font-medium capitalize">
              {pathname.split('/').filter(Boolean).pop() || 'Dashboard'}
            </span>
          </div>

          <div className="flex items-center gap-2 ml-auto">
            {/* Theme toggle */}
            <button onClick={toggle}
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border t-border"
              style={{backgroundColor: isLight ? '#f8fafc' : 'rgba(255,255,255,0.05)', color:'var(--text-secondary)'}}>
              {isLight
                ? <><Moon size={13} /><span className="hidden sm:inline">Dark</span></>
                : <><Sun size={13} /><span className="hidden sm:inline">Light</span></>
              }
            </button>

            <button className="relative p-2 rounded-lg transition t-secondary">
              <Bell size={16} />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
            </button>

            <div className="flex items-center gap-2.5 pl-3 t-border" style={{borderLeft:'1px solid var(--border)'}}>
              <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-blue-700 flex items-center justify-center">
                <span className="text-white text-xs font-bold">{user?.name?.[0] || 'A'}</span>
              </div>
              <span className="text-sm font-medium t-primary hidden sm:block">{user?.name}</span>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto p-5 md:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
