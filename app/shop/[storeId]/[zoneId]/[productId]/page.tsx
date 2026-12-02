import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { storeProducts, stores, toSelection, type Selection } from '@/lib/demo';
import { ProductPage } from '../../../product-page';

type Props = { params: Promise<Selection> };
const locations = stores.flatMap(storeProducts);

export function generateStaticParams() {
  return locations.map(toSelection);
}

function findLocation({ storeId, zoneId, productId }: Selection) {
  return locations.find(({ store, zone, product }) => store.id === storeId && zone.id === zoneId && product.id === productId);
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const location = findLocation(await params);
  return { title: location?.product.name ?? 'Карточка товара' };
}

export default async function CatalogProductPage({ params }: Props) {
  const location = findLocation(await params);
  if (!location) notFound();
  return <ProductPage location={location} />;
}
