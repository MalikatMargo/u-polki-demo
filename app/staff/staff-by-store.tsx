'use client';

import { useSearchParams } from 'next/navigation';
import { findStore, stores } from '@/lib/demo';
import { StaffScreen } from './staff-screen';

export function StaffByStore() {
  const store = findStore(useSearchParams().get('store')) ?? stores[0];
  return <StaffScreen key={store.id} store={store} />;
}
