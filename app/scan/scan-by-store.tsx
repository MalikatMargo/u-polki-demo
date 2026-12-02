'use client';

import { useSearchParams } from 'next/navigation';
import { findStore, stores } from '@/lib/demo';
import { Scanner } from './scanner';

export function ScanByStore() {
  const store = findStore(useSearchParams().get('store')) ?? stores[0];
  return <Scanner key={store.id} store={store} />;
}
