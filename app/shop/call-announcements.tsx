'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { readDemoCall, subscribeToDemoCalls } from '@/lib/demo-calls';
import { isOpenCall, meetingWaitInstruction, type HelpCall } from '@/lib/demo';

let watchedCall: HelpCall | undefined;
let announcement = '';
const localPolls = new Set<string>();
const listeners = new Set<() => void>();

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

function setAnnouncement(message: string) {
  if (message === announcement) return;
  announcement = message;
  listeners.forEach((listener) => listener());
}

export function watchCall(call: HelpCall) {
  if (watchedCall?.id !== call.id && isOpenCall(call.status)) setAnnouncement('');
  watchedCall = isOpenCall(call.status) ? call : undefined;
}

export function registerLocalCallPoll(id: string) {
  localPolls.add(id);
  return () => { localPolls.delete(id); };
}

function refresh() {
  const current = watchedCall;
  if (!current || localPolls.has(current.id)) return;
  const call = readDemoCall(current.id);
  if (!call || current.status === call.status) return;

  watchCall(call);
  if (call.status === 'accepted') setAnnouncement(`Сотрудник принял запрос. ${meetingWaitInstruction(call)}`);
  if (call.status === 'completed') setAnnouncement('Сотрудник завершил вызов.');
  if (call.status === 'cancelled') setAnnouncement('Запрос отменён.');
}

export function CallAnnouncements() {
  const message = useSyncExternalStore(subscribe, () => announcement, () => '');
  useEffect(() => subscribeToDemoCalls(refresh), []);
  return <p className="visually-hidden" aria-live="polite" aria-atomic="true">{message}</p>;
}
