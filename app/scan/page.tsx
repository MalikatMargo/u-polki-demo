import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ScanByStore } from './scan-by-store';

export const metadata: Metadata = { title: 'Сканировать штрихкод' };

export default function ScanPage() {
  return (
    <main className="screen screen--scan">
      <Suspense fallback={<header className="page-heading"><h1>Сканировать штрихкод</h1></header>}>
        <ScanByStore />
      </Suspense>
    </main>
  );
}
