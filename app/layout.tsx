import type { Metadata } from 'next';
import type { CSSProperties, ReactNode } from 'react';
import { publicAsset } from '@/lib/public-asset';
import { CityPicker } from './city-picker';
import { SiteBrand } from './site-brand';
import { CallAnnouncements } from './shop/call-announcements';
import './globals.css';

const shelfStyle = Object.fromEntries(
  ['apple', 'milk', 'croissant', 'jam', 'pear'].map((product) => [
    `--shelf-${product}`, `url("${publicAsset(`/header-shelf/${product}.webp`)}")`,
  ]),
) as CSSProperties;

export const metadata: Metadata = {
  title: { default: 'У полки · Демо', template: '%s · У полки' },
  description: 'Состав товара и вызов сотрудника магазина.',
  other: { 'text-scale': 'scale' },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="ru">
      <body>
        <header className="site-header site-header--shared">
          <div className="site-header__inner">
            <SiteBrand href="/" />
            <div className="site-header__shelf" aria-hidden="true">
              <div className="site-header__shelf-scene" style={shelfStyle}>
                <span className="site-header__shelf-plank" />
                <span className="site-header__shelf-product" data-product="apple" />
                <span className="site-header__shelf-product" data-product="milk" />
                <span className="site-header__shelf-product" data-product="croissant" />
                <span className="site-header__shelf-product" data-product="jam" />
                <span className="site-header__shelf-product" data-product="pear" />
              </div>
            </div>
            <CityPicker />
          </div>
        </header>
        {children}
        <CallAnnouncements />
      </body>
    </html>
  );
}
