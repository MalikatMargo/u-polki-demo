'use client';

import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { findStore, stores, type Store } from '@/lib/demo';
import { CatalogSearch } from './catalog-search';

export function CatalogByStore() {
  const params = useSearchParams();
  return <CatalogView
    store={findStore(params.get('store')) ?? stores[0]}
    query={(params.get('q') ?? '').slice(0, 100)}
    zone={params.get('zone') ?? ''}
  />;
}

export function CatalogView({ store, query = '', zone = '' }: { store: Store; query?: string; zone?: string }) {
  const zoneId = store.zones.find(({ id }) => id === zone)?.id ?? '';
  const showStoreName = store.id !== stores[0].id;

  return (
    <main className="screen screen--catalog">
      <header className="page-heading catalog-heading">
        <Link href={`/?store=${store.id}`} className="text-link catalog-back">На главную</Link>
        <h1 id="catalog-title" tabIndex={-1} aria-describedby={showStoreName ? 'catalog-store' : undefined}>Каталог товаров</h1>
        {showStoreName && <p id="catalog-store" className="page-heading__context">{store.name}</p>}
      </header>
      <CatalogSearch key={`${store.id}:${zoneId}:${query}`} store={store} initialQuery={query} initialZoneId={zoneId} />
    </main>
  );
}
