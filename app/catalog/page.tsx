import type { Metadata } from 'next';
import { Suspense } from 'react';
import { stores } from '@/lib/demo';
import { CatalogByStore, CatalogView } from './catalog-view';

export const metadata: Metadata = { title: 'Каталог товаров' };

export default function CatalogPage() {
  return (
    <Suspense fallback={<CatalogView store={stores[0]} />}>
      <CatalogByStore />
    </Suspense>
  );
}
