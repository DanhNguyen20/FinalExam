import * as SecureStore from 'expo-secure-store';

let base = '', token = '';
export const getBase = () => base;
export const setBase = url => { base = url.trim().replace(/\/+$/, ''); if (base && !/^https?:\/\//i.test(base)) base = 'http://' + base; };

export async function restore() {
  setBase((await SecureStore.getItemAsync('fp_url')) || '');
  token = (await SecureStore.getItemAsync('fp_token')) || '';
  return !!token;
}
export async function saveSession(t) {
  token = t;
  await SecureStore.setItemAsync('fp_url', base);
  await SecureStore.setItemAsync('fp_token', t);
}
export async function clearSession() { token = ''; await SecureStore.deleteItemAsync('fp_token'); }

let onExpired = () => {};
export const setOnExpired = f => { onExpired = f; };

export async function api(path, method = 'GET', body) {
  const stop = new AbortController(), timer = setTimeout(() => stop.abort(), 60000);
  let res;
  try {
    res = await fetch(`${base}/api/v2/${path}`, { method, signal: stop.signal, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: body ? JSON.stringify(body) : undefined });
  } catch (e) {
    throw new Error('Không kết nối được máy chủ. Kiểm tra địa chỉ, Wi-Fi và máy chủ đang chạy.');
  } finally { clearTimeout(timer); }
  const data = await res.json().catch(() => null);
  if (!data) throw new Error('Địa chỉ này không phải máy chủ Factory Plan.');
  if (!res.ok) {
    if (res.status === 401 && path !== 'login') onExpired();
    throw new Error(data.message || `Lỗi ${res.status}`);
  }
  return data;
}
