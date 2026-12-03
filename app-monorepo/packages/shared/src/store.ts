import {createClient} from '@supabase/supabase-js';
import {Order, WaiterCall, MenuItem, OrderStatus} from './types';
import {MENU} from './data';

type S = {orders: Order[]; calls: WaiterCall[]; menu: MenuItem[]};
const env = (k: string) => (typeof process !== 'undefined' && (process as any).env?.[k]) || (import.meta as any)?.env?.[k];
const url = env('VITE_SUPABASE_URL') || env('EXPO_PUBLIC_SUPABASE_URL');
const key = env('VITE_SUPABASE_ANON_KEY') || env('EXPO_PUBLIC_SUPABASE_ANON_KEY');
export const sb = url && key ? createClient(url, key) : null;
let state: S = {orders: [], calls: [], menu: MENU.map(x => ({...x}))};
const subs = new Set<() => void>();
const emit = () => subs.forEach(f => f());
const bc = typeof BroadcastChannel !== 'undefined' ? new BroadcastChannel('lm') : null;
const RANK: Record<OrderStatus, number> = {Recebido: 0, 'Em Preparação': 1, 'A Caminho da Mesa': 2, Entregue: 3};

function mergeOrders(a: Order[], b: Order[]) {
  const map = new Map<string, Order>();
  for (const o of [...a, ...b]) {
    const prev = map.get(o.id);
    if (!prev || RANK[o.status] >= RANK[prev.status]) map.set(o.id, o);
  }
  return [...map.values()].sort((x, y) => y.createdAt - x.createdAt);
}

function mergeCalls(a: WaiterCall[], b: WaiterCall[]) {
  const map = new Map<string, WaiterCall>();
  for (const c of [...a, ...b]) {
    const prev = map.get(c.id);
    if (!prev) map.set(c.id, c);
    else map.set(c.id, {...prev, ...c, createdAt: Math.min(prev.createdAt, c.createdAt), resolved: prev.resolved || c.resolved});
  }
  return [...map.values()].sort((x, y) => y.createdAt - x.createdAt);
}

function apply(p: Partial<S>) {
  state = {
    orders: p.orders ? mergeOrders(state.orders, p.orders) : state.orders,
    calls: p.calls ? mergeCalls(state.calls, p.calls) : state.calls,
    menu: p.menu ?? state.menu,
  };
  emit();
}

if (bc) bc.onmessage = e => { if (e.data) apply(e.data as Partial<S>); };

const set = (p: Partial<S>) => {
  state = {...state, ...p};
  emit();
  bc?.postMessage(p);
};

export const store = {
  get: () => state,
  subscribe: (f: () => void) => { subs.add(f); return () => { subs.delete(f); }; },
  async placeOrder(o: Order) {
    set({orders: [o, ...state.orders]});
    if (sb) await sb.from('orders').insert({id: o.id, table_no: o.table, zone: o.zone, payload: o, status: o.status});
  },
  async setStatus(id: string, status: Order['status']) {
    set({orders: state.orders.map(o => o.id === id ? {...o, status} : o)});
    if (sb) await sb.from('orders').update({status}).eq('id', id);
  },
  async call(c: WaiterCall) {
    set({calls: [c, ...state.calls]});
    if (sb) await sb.from('waiter_calls').insert({id: c.id, table_no: c.table, zone: c.zone, reason: c.reason});
  },
  async resolve(id: string) {
    set({calls: state.calls.map(c => c.id === id ? {...c, resolved: true} : c)});
    if (sb) await sb.from('waiter_calls').update({resolved: true}).eq('id', id);
  },
  toggle(id: string) { set({menu: state.menu.map(m => m.id === id ? {...m, available: !m.available} : m)}); },
  metrics() {
    const d = state.orders;
    const rev = d.reduce((s, o) => s + o.total, 0);
    const cnt: Record<string, number> = {};
    d.forEach(o => o.lines.forEach(l => cnt[l.item.name] = (cnt[l.item.name] || 0) + l.qty));
    return {
      rev, n: d.length, avg: d.length ? Math.round(rev / d.length) : 0,
      pending: state.calls.filter(c => !c.resolved).length,
      resolved: state.calls.filter(c => c.resolved).length,
      top: Object.entries(cnt).sort((a, b) => b[1] - a[1]).slice(0, 3),
    };
  },
};

function orderFromRow(row: any): Order | null {
  const payload = row?.payload;
  if (!payload?.id) return null;
  return {...payload, status: row.status || payload.status};
}

function callFromRow(row: any): WaiterCall | null {
  if (!row?.id || !row.reason) return null;
  const created = row.created_at ? new Date(row.created_at).getTime() : Date.now();
  return {
    id: row.id,
    table: row.table_no || row.table,
    zone: row.zone,
    reason: row.reason,
    createdAt: Number.isFinite(created) ? created : Date.now(),
    resolved: !!row.resolved,
  };
}

async function pull() {
  if (!sb) return;
  const [orders, calls] = await Promise.all([
    sb.from('orders').select('id,status,payload'),
    sb.from('waiter_calls').select('id,table_no,zone,reason,resolved,created_at'),
  ]);
  const next: Partial<S> = {};
  if (orders.data) next.orders = orders.data.map(orderFromRow).filter((o): o is Order => !!o);
  if (calls.data) next.calls = calls.data.map(callFromRow).filter((c): c is WaiterCall => !!c);
  if (next.orders || next.calls) apply(next);
}

if (sb) {
  pull();
  sb.channel('rt')
    .on('postgres_changes', {event: '*', schema: 'public', table: 'orders'}, () => { pull(); })
    .on('postgres_changes', {event: '*', schema: 'public', table: 'waiter_calls'}, () => { pull(); })
    .subscribe();
}
