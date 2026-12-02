import type { Metadata } from 'next';
import { demo, storeProducts, stores } from '@/lib/demo';
import { ProductPage } from './product-page';

export const metadata: Metadata = { title: demo.product.name };

export default function ShopPage() {
  const location = storeProducts(stores[0]).find(({ product }) => product.id === demo.product.id)!;
  return <ProductPage location={location} />;
}
