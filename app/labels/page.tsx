import type { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import QRCode from 'qrcode';
import { toBuffer } from 'bwip-js/node';
import { demo, findBarcode, productPath, stores } from '@/lib/demo';
import { publicAsset } from '@/lib/public-asset';
import { PrintButton } from './print-button';

export const metadata: Metadata = { title: 'Пробная этикетка' };

export default async function LabelsPage() {
  const location = findBarcode(stores[0], demo.product.barcode)!;
  const path = productPath(location);
  const localPort = process.env.NODE_ENV === 'development' ? 3000 : 4173;
  const origin = process.env.NEXT_PUBLIC_SITE_ORIGIN || `http://localhost:${localPort}`;
  const url = new URL(publicAsset(`${path}/`), origin).href;
  const { name, barcode } = location.product;
  const [png, qr] = await Promise.all([
    toBuffer({ bcid: 'ean13', text: barcode, scale: 3, height: 15, paddingwidth: 10, backgroundcolor: 'FFFFFF' }),
    QRCode.toDataURL(url, { errorCorrectionLevel: 'M', scale: 8, margin: 4 }),
  ]);

  return (
    <main className="screen screen--labels print-sheet">
      <header className="page-heading print-heading">
        <h1>Пробная этикетка</h1>
        <p className="page-heading__context">{name}</p>
      </header>
      <nav className="print-controls" aria-label="Действия с этикеткой">
        <PrintButton />
        <Link className="button button--secondary" href="/scan">Открыть сканер</Link>
        <Link className="button button--secondary" href={path}>Карточка товара</Link>
      </nav>
      <ul className="labels-grid" role="list">
        <li className="card qr-label">
          <h2>Штрихкод</h2>
          <Image className="qr-label__image" src={`data:image/png;base64,${png.toString('base64')}`}
            width={png.readUInt32BE(16)} height={png.readUInt32BE(20)} alt="" />
          <p className="barcode-digits">{barcode}</p>
          <p>Наведите камеру сканера на штрихкод или введите цифры вручную.</p>
        </li>
        <li className="card qr-label">
          <h2>QR-код</h2>
          <Image className="qr-label__image" src={qr} width={164} height={164} alt="" />
          <p>Откройте карточку товара камерой телефона.</p>
        </li>
      </ul>
    </main>
  );
}
