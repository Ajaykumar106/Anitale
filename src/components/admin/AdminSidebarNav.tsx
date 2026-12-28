'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Radio,
  Users,
  Film,
  BarChart3,
  Activity,
  ShieldAlert,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const ADMIN_NAV_ITEMS = [
  { href: '/admin', label: 'Overview', icon: LayoutDashboard, exact: true },
  { href: '/admin/live', label: 'Live Broadcast', icon: Radio, accent: true },
  { href: '/admin/users', label: 'Users', icon: Users },
  { href: '/admin/media', label: 'Media', icon: Film },
  { href: '/admin/moderation', label: 'Moderation', icon: ShieldAlert },
  { href: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { href: '/admin/health', label: 'Health', icon: Activity },
];

export function AdminSidebarNav() {
  const pathname = usePathname();

  return (
    <nav className="flex md:flex-col gap-1.5 overflow-x-auto pb-1 md:pb-0">
      {ADMIN_NAV_ITEMS.map((item) => {
        const isActive = item.exact
          ? pathname === item.href
          : pathname?.startsWith(item.href);
        const Icon = item.icon;

        return (
          <Link
            key={item.href}
            href={item.href}
            className={cn(
              'inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all border',
              isActive
                ? item.accent
                  ? 'bg-red-500/15 text-red-500 border-red-500/35 shadow-xs'
                  : 'bg-primary text-primary-foreground border-primary shadow-xs'
                : 'border-transparent text-muted-foreground hover:text-foreground hover:bg-accent'
            )}
          >
            <Icon className={cn('w-4 h-4 shrink-0', item.accent && 'text-red-500')} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
