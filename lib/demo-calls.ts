import {
  demo, findMeetingPoint, findStore, isOpenCall, storeProducts, type CallSelection, type HelpCall,
} from './demo';

const storageKey = 'u-polki-demo:calls:v1';
const changeEvent = 'u-polki-demo:calls-changed';
type StoredCall = HelpCall & { requestKey: string };
let memory: StoredCall[] = [];
let storageAvailable = true;

function readCalls(): StoredCall[] {
  if (storageAvailable) {
    try {
      const value: unknown = JSON.parse(window.localStorage.getItem(storageKey) ?? '[]');
      memory = Array.isArray(value) ? value : [];
    } catch {
      storageAvailable = false;
    }
  }
  return memory;
}

function writeCalls(calls: StoredCall[]) {
  memory = calls.slice(0, 25);
  if (storageAvailable) {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(memory));
    } catch {
      storageAvailable = false;
    }
  }
  window.dispatchEvent(new Event(changeEvent));
}

function withCallLock<T>(operation: () => T): Promise<T> {
  if (storageAvailable && navigator.locks) return navigator.locks.request(storageKey, operation);
  return Promise.resolve().then(operation);
}

export function subscribeToDemoCalls(listener: () => void) {
  function onStorage(event: StorageEvent) {
    if (event.key === storageKey || event.key === null) listener();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener(changeEvent, listener);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener(changeEvent, listener);
  };
}

export function listDemoCalls(storeId: string) {
  return readCalls().filter((call) => call.storeId === storeId);
}

export function readDemoCall(id?: string): HelpCall | null {
  const calls = readCalls();
  if (id !== undefined) return calls.find((call) => call.id === id) ?? null;
  return calls.find((call) => isOpenCall(call.status)) ?? calls[0] ?? null;
}

export function createDemoCall(selection: CallSelection, { requestKey, meetingZoneId }: {
  requestKey: string;
  meetingZoneId: string;
}): Promise<HelpCall> {
  const store = findStore(selection.storeId);
  const zone = findMeetingPoint(store, meetingZoneId);
  if (!store || !zone) throw new Error('Demo meeting point is missing');
  const general = 'kind' in selection;
  const location = general ? undefined : storeProducts(store).find(({ product, zone: productZone }) => (
    product.id === selection.productId && productZone.id === selection.zoneId
  ));
  if (!general && !location) throw new Error('Demo product is missing');

  return withCallLock(() => {
    const calls = readCalls();
    const previous = calls.find((call) => call.requestKey === requestKey) ?? calls.find((call) => isOpenCall(call.status));
    if (previous) return previous;

    const call: StoredCall = {
      id: requestKey, requestKey,
      storeId: store.id, store: store.name,
      zoneId: zone.id, zone: zone.name,
      productId: location?.product.id ?? '', product: location?.product.name ?? '',
      reason: general ? 'Нужна помощь покупателю' : demo.reason,
      createdAt: new Date().toISOString(),
      status: 'pending', acceptedAt: null, closedAt: null,
    };
    writeCalls([call, ...calls]);
    return call;
  });
}

const allowedTransitions = {
  accepted: ['pending'],
  completed: ['accepted'],
  cancelled: ['pending', 'accepted'],
} satisfies Record<string, HelpCall['status'][]>;

export function updateDemoCall(id: string, status: keyof typeof allowedTransitions): Promise<HelpCall> {
  return withCallLock(() => {
    const calls = readCalls();
    const call = calls.find((item) => item.id === id);
    if (!call) throw new Error('Demo call is missing');
    const allowed: readonly HelpCall['status'][] = allowedTransitions[status];
    if (!allowed.includes(call.status)) return call;

    const timestamp = new Date().toISOString();
    const updated: StoredCall = {
      ...call, status,
      ...(status === 'accepted' ? { acceptedAt: timestamp } : { closedAt: timestamp }),
    };
    writeCalls(calls.map((item) => item.id === id ? updated : item));
    return updated;
  });
}
