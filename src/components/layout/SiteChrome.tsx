'use client';

import { ReactNode } from 'react';
import { usePathname } from 'next/navigation';

export function SiteChrome({
  navbar,
  footer,
  bottomNav,
  children,
}: {
  navbar: ReactNode;
  footer: ReactNode;
  bottomNav: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const isAdminRoute = pathname?.startsWith('/admin');

  if (isAdminRoute) {
    return <div className="min-h-screen bg-background text-foreground">{children}</div>;
  }

  return (
    <div className="relative flex min-h-screen flex-col pb-[calc(4rem+env(safe-area-inset-bottom))] md:pb-0">
      {navbar}
      <main className="flex-1">{children}</main>
      {footer}
      {bottomNav}
    </div>
  );
}
