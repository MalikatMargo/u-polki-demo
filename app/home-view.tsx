'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { demo, findStore, stores, type Store } from '@/lib/demo';
import { HomeVideo } from './home-video';
import { ScanLink } from './scan/scan-link';
import { CallButton } from './shop/call-button';
import { TaskIcon } from './task-icon';

export function HomeByStore() {
  const store = findStore(useSearchParams().get('store')) ?? stores[0];
  return <HomeView store={store} />;
}

export function HomeView({ store }: { store: Store }) {

  return (
    <main className="screen screen--home">
      <div className="home-workspace">
        <header className="page-heading home-heading">
          <h1 id="home-title">Ваш помощник <span>в <span className="home-heading__brand">магазине</span></span></h1>
          {store.id !== demo.store.id && <p className="home-store">{store.name}</p>}
        </header>
        <div className="home-panel">
          <nav className="home-actions" aria-label="Действия в магазине">
            <Link className="task-button task-button--secondary" href={`/catalog?store=${store.id}`}>
              <TaskIcon task="find" />
              <span className="task-button__copy"><strong>Найти товар</strong></span>
              <span className="task-button__arrow" aria-hidden="true" />
            </Link>
            <ScanLink className="task-button task-button--scan" href={`/scan?store=${store.id}`}>
              <TaskIcon task="scan" />
              <span className="task-button__copy"><strong>Сканировать штрихкод</strong></span>
              <span className="task-button__arrow" aria-hidden="true" />
            </ScanLink>
            <CallButton key={store.id} selection={{ kind: 'general', storeId: store.id }} />
          </nav>
          <div className="home-demo">
            <p>Демо · вызовы сохраняются в этом браузере.</p>
            <Link className="text-link" href={`/staff?store=${store.id}`}>Панель сотрудника</Link>
          </div>
        </div>
        <HomeVideo />
      </div>
    </main>
  );
}
