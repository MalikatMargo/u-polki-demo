'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { listDemoCalls, subscribeToDemoCalls } from '@/lib/demo-calls';
import { meetingPlace, russianQuantity, type HelpCall, type Store } from '@/lib/demo';
import { racksForZone } from '@/lib/store-plan';
import { StorePlan } from '../shop/location-map';
import { SiteBrand } from '../site-brand';
import { StaffQueue } from './staff-queue';

const stage = { pending: 0, accepted: 1, completed: 2, cancelled: 2 } as const;

function orderCalls(calls: HelpCall[]) {
  return calls.toSorted((a, b) => stage[a.status] - stage[b.status] || b.createdAt.localeCompare(a.createdAt));
}

export function StaffScreen({ store }: { store: Store }) {
  const [section, setSection] = useState<'calls' | 'plan'>('calls');
  const [calls, setCalls] = useState<HelpCall[]>([]);
  const [selectedCallId, setSelectedCallId] = useState<string>();
  const [noticeIds, setNoticeIds] = useState<Set<string>>(() => new Set());
  const queueHeading = useRef<HTMLHeadingElement>(null);
  const planHeading = useRef<HTMLHeadingElement>(null);
  const focusSection = useRef(false);

  useEffect(() => {
    let knownCallIds: Set<string> | undefined;

    function refresh() {
      const current = orderCalls(listDemoCalls(store.id));
      const known = knownCallIds;
      if (known) {
        const pending = current.filter(({ status }) => status === 'pending');
        setNoticeIds((previous) => new Set(pending.filter(({ id }) => !known.has(id) || previous.has(id)).map(({ id }) => id)));
      }
      knownCallIds = new Set(current.map(({ id }) => id));
      setCalls(current);
    }

    const unsubscribe = subscribeToDemoCalls(refresh);
    const initialLoad = window.setTimeout(refresh, 0);
    return () => {
      window.clearTimeout(initialLoad);
      unsubscribe();
    };
  }, [store.id]);

  useEffect(() => {
    if (!focusSection.current) return;
    (section === 'calls' ? queueHeading : planHeading).current?.focus();
    focusSection.current = false;
  }, [section]);

  function openSection(next: 'calls' | 'plan') {
    if (next === section) return;
    focusSection.current = true;
    setSection(next);
  }

  const waitingCount = calls.filter((call) => call.status === 'pending').length;
  const activeCount = calls.filter((call) => call.status === 'accepted').length;
  const newCalls = calls.filter(({ id, status }) => status === 'pending' && noticeIds.has(id));
  const latest = newCalls[0];
  const selectedCall = calls.find(({ id }) => id === selectedCallId) ?? calls[0];
  const noticeTitle = newCalls.length > 1
    ? russianQuantity(newCalls.length, ['новый вызов', 'новых вызова', 'новых вызовов'])
    : 'Новый вызов покупателя';
  const noticePlace = latest && meetingPlace(latest);
  const buyer = `/?store=${store.id}`;

  return (
    <div className="staff-workspace">
      <div className="staff-workspace__layout">
        <aside className="staff-sidebar" aria-label="Управление магазином">
          <div className="staff-sidebar__inner">
            <div className="staff-sidebar__brand">
              <SiteBrand href={buyer} />
              <p>{store.name}</p>
            </div>
            <nav className="staff-sections" aria-label="Разделы панели">
              <button type="button" aria-pressed={section === 'calls'} onClick={() => openSection('calls')}>
                <StaffIcon name="bell" /><span>Вызовы</span>
                {waitingCount > 0 && <span className="staff-sections__count" aria-hidden="true">{waitingCount}</span>}
              </button>
              <button type="button" aria-pressed={section === 'plan'} onClick={() => openSection('plan')}>
                <StaffIcon name="map" /><span>Схема зала</span>
              </button>
            </nav>
            <Link className="text-link staff-demo-return" href={buyer}>На экран покупателя</Link>
          </div>
        </aside>
        <div className="staff-content">
          <p className="visually-hidden" aria-live="polite" aria-atomic="true" id="staff-call-announcement">
            {latest && `${noticeTitle}. ${noticePlace}.`}
          </p>
          {latest && (
            <aside className="staff-notice" aria-label="Уведомление о вызове">
              <span className="staff-notice__marker"><StaffIcon name="bell" /></span>
              <div aria-hidden="true"><strong>{noticeTitle}</strong><p>{noticePlace}</p></div>
              {section === 'plan' && <button type="button" className="button button--secondary"
                aria-describedby="staff-call-announcement" onClick={() => {
                setSelectedCallId(latest.id);
                openSection('calls');
              }}>К заявкам</button>}
            </aside>
          )}
          <section className="queue" aria-labelledby="queue-title" hidden={section !== 'calls'}>
            <header className="staff-queue-heading">
              <h1 className="staff-title" id="queue-title" tabIndex={-1} ref={queueHeading}>Вызовы покупателей</h1>
              <dl className="queue-counts">
                <div className="staff-call-badge" data-tone="pending"><dt>Новые</dt><dd>{waitingCount}</dd></div>
                <div className="staff-call-badge" data-tone="accepted"><dt>В работе</dt><dd>{activeCount}</dd></div>
              </dl>
            </header>
            {selectedCall ? <StaffQueue calls={calls} selected={selectedCall} onSelect={setSelectedCallId}
              onUpdate={() => setCalls(orderCalls(listDemoCalls(store.id)))} /> : (
              <div className="card empty-queue">
                <span className="empty-queue__mark"><StaffIcon name="bell" /></span>
                <strong>Новых вызовов нет</strong>
                <p>Откройте экран покупателя в этом браузере и отправьте пробный вызов.</p>
              </div>
            )}
          </section>
          {section === 'plan' && (
            <section aria-labelledby="staff-plan-title">
              <h1 className="staff-title staff-plan-title" id="staff-plan-title" tabIndex={-1} ref={planHeading}>Схема зала</h1>
              <div className="staff-plan-layout">
                <StorePlan mode="overview" />
                <section className="card staff-plan-departments" aria-labelledby="staff-departments-title">
                  <h2 id="staff-departments-title">Отделы и стеллажи</h2>
                  <dl>
                    {store.zones.map(({ id, name }) => {
                      const racks = racksForZone(id);
                      return <div key={id}>
                        <dt>{name}</dt>
                        <dd>{racks.length === 1 ? 'Стеллаж' : 'Стеллажи'} {racks.join(', ')}</dd>
                      </div>;
                    })}
                  </dl>
                </section>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function StaffIcon({ name }: { name: 'bell' | 'map' }) {
  const paths = {
    bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
    map: 'm3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3zm6-3v15m6-12v15',
  };
  return <svg className="staff-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7"
    strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
