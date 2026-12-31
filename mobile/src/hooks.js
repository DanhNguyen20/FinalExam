import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { day, nameOf } from './theme';
/* Tải dữ liệu kèm trạng thái đang tải, lỗi mạng, kéo để làm mới */
export function useLoad(fn, deps) {
  const [state, set] = useState({ data: null, error: '', busy: true });
  const load = useCallback(async () => {
    set(x => ({ ...x, busy: true, error: '' }));
    try { set({ data: await fn(), error: '', busy: false }); }
    catch (e) { set(x => ({ ...x, error: e.message, busy: false })); }
  }, deps);
  useEffect(() => { load(); }, [load]);
  return { ...state, load };
}
export const loadRefs = async resources => {
  const refs = {};
  await Promise.all(['orders', 'centers'].filter(k => resources.some(r => r.key === k)).map(async k => { refs[k] = await api(k); }));
  return refs;
};
export function show(refs, [, , type], v) {
  if (typeof type === 'object') return type[v] ?? v ?? '–';
  if (type.startsWith('ref:')) return nameOf((refs[type.slice(4)] || []).find(x => x._id === v));
  if (type === 'date') return day(v);
  return v === undefined || v === null || v === '' ? '–' : String(v);
}

