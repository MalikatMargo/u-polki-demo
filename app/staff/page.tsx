import type { Metadata } from 'next';
import { Suspense } from 'react';
import { stores } from '@/lib/demo';
import { StaffByStore } from './staff-by-store';
import { StaffScreen } from './staff-screen';
import './staff.css';

export const metadata: Metadata = { title: 'Панель сотрудника' };

export default function StaffPage() {
  return (
    <main className="screen screen--staff">
      <Suspense fallback={<StaffScreen store={stores[0]} />}>
        <StaffByStore />
      </Suspense>
    </main>
  );
}
