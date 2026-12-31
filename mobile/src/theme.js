import { StatusBar as RNStatusBar, StyleSheet } from 'react-native';
export const C = { ink: '#111827', muted: '#64748b', bg: '#f5f7fb', line: '#e5e7eb', v: '#2563eb', c: '#2563eb', p: '#dc2626', red: '#b91c1c', white: '#fff' };
export const ROLE = { admin: 'Quản trị', planner: 'Điều độ', supervisor: 'Giám sát', operator: 'Công nhân' };
export const TAG = { in_progress: ['#dbeafe', '#1d4ed8'], completed: ['#def6ea', '#0d7a48'], closed: ['#def6ea', '#0d7a48'], open: ['#ffe4ec', C.red], paused: ['#ffe4ec', C.red], blocked: ['#ffe4ec', C.red], maintenance: ['#fff0dc', '#a45a0c'], planned: ['#dcf5f8', '#0b6c80'] };
export const day = v => (v ? new Date(v).toLocaleDateString('vi-VN') : '–');
export const nameOf = o => (o ? o.orderCode || o.name || o.fullName : '–');
export const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 6e4).toISOString().slice(0, 10);

export const top = (RNStatusBar.currentHeight || 24) + 8;
export const s = StyleSheet.create({
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { backgroundColor: C.white, borderBottomWidth: 1, borderColor: C.line, paddingTop: top, paddingBottom: 12, paddingHorizontal: 16 },
  logo: { color: C.ink, fontSize: 38, fontWeight: '800', marginTop: top },
  logoSmall: { color: C.ink, fontSize: 20, fontWeight: '800' },
  sheet: { backgroundColor: C.bg, borderTopLeftRadius: 28, borderTopRightRadius: 28, padding: 24, paddingBottom: 40 },
  h1: { fontSize: 24, fontWeight: '800', color: C.ink, marginBottom: 14 },
  h2: { fontSize: 16, fontWeight: '700', color: C.ink, marginTop: 18, marginBottom: 4 },
  muted: { color: C.muted, fontSize: 13 },
  label: { fontWeight: '600', color: C.ink, fontSize: 13, marginBottom: 6 },
  input: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line, borderRadius: 12, padding: 12, fontSize: 16, color: C.ink },
  btn: { backgroundColor: C.v, borderRadius: 12, paddingVertical: 14, paddingHorizontal: 16, alignItems: 'center', marginTop: 8 },
  ghost: { backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  danger: { backgroundColor: '#ffe7ee' },
  small: { paddingVertical: 9, paddingHorizontal: 14, marginTop: 0 },
  btnText: { color: C.white, fontWeight: '700', fontSize: 15 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { paddingVertical: 9, paddingHorizontal: 13, borderRadius: 20, backgroundColor: C.white, borderWidth: 1, borderColor: C.line },
  chipOn: { backgroundColor: C.v, borderColor: C.v },
  tag: { fontSize: 12, fontWeight: '700', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 12, overflow: 'hidden' },
  card: { backgroundColor: C.white, borderRadius: 16, borderWidth: 1, borderColor: C.line, padding: 14, marginTop: 12 },
  cardTitle: { fontSize: 16, fontWeight: '800', color: C.ink, flex: 1 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 10, marginBottom: 4 },
  value: { color: C.ink, flexShrink: 1, textAlign: 'right' },
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  bar: { height: 8, borderRadius: 8, backgroundColor: C.line, overflow: 'hidden', marginVertical: 6 },
  barFill: { height: 8, backgroundColor: C.v },
  grid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  stat: { width: '48%', backgroundColor: C.white, borderTopWidth: 4, borderWidth: 1, borderColor: C.line, borderRadius: 16, padding: 16, marginBottom: 12 },
  statNum: { fontSize: 28, fontWeight: '800' },
  photo: { width: '100%', height: 200, borderRadius: 12, marginTop: 10 },
  errorBox: { backgroundColor: '#ffe7ee', borderRadius: 12, padding: 12, marginBottom: 12, gap: 8 },
  error: { color: C.red, fontWeight: '600', marginVertical: 6 },
  tabs: { flexDirection: 'row', backgroundColor: C.white, borderTopWidth: 1, borderColor: C.line, paddingVertical: 8 },
  tab: { flex: 1, alignItems: 'center' }
});
