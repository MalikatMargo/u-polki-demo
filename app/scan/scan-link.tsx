'use client';

import Link from 'next/link';
import type { ReactNode } from 'react';

let openedFromHome = false;

export function scanOpenedFromHome() {
  return openedFromHome;
}

export function ScanLink({ children, className, href }: { children: ReactNode; className: string; href: string }) {
  return <Link className={className} href={href} onNavigate={() => { openedFromHome = true; }}>{children}</Link>;
}
