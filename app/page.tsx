import { Suspense } from 'react';
import { stores } from '@/lib/demo';
import { HomeByStore, HomeView } from './home-view';

export default function Home() {
  return (
    <Suspense fallback={<HomeView store={stores[0]} />}>
      <HomeByStore />
    </Suspense>
  );
}
