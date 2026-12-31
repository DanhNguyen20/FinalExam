import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, RefreshControl, ScrollView, StatusBar as RNStatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { C, ROLE, TAG, day, nameOf, today, s } from '../theme';
import { api, getBase, saveSession, setBase } from '../api';
import { Btn, Input, Chips, Tag, Bar, Page } from '../components';
import { useLoad, loadRefs, show } from '../hooks';
import * as ImagePicker from 'expo-image-picker';

export default function Form({ meta, name, record, close }) {
  const r = meta.resources.find(x => x.key === name);
  const [values, setValues] = useState(() => {
    const v = {};
    for (const [k, , type, optional] of r.fields) {
      let x = record[k];
      if (type === 'date') x = x ? String(x).slice(0, 10) : today();
      else if (x === undefined && typeof type === 'object' && !optional) x = Object.keys(type)[0];
      v[k] = x === undefined || x === null ? '' : String(x);
    }
    return v;
  });
  const [photo, setPhoto] = useState(''), [busy, setBusy] = useState(false), [error, setError] = useState('');
  const q = useLoad(async () => {
    const refs = await loadRefs(meta.resources);
    if (r.fields.some(f => f[2] === 'ref:users') && meta.resources.some(x => x.key === 'users')) refs.users = await api('users');
    if (record.hasPhoto) setPhoto((await api('photo/' + record._id)).photo);
    return refs;
  }, []);
  const set = k => x => setValues(v => ({ ...v, [k]: x }));
  async function pick(camera) {
    try {
      if (camera && !(await ImagePicker.requestCameraPermissionsAsync()).granted) return Alert.alert('Cần quyền camera', 'Hãy cấp quyền camera trong Cài đặt.');
      const res = await (camera ? ImagePicker.launchCameraAsync : ImagePicker.launchImageLibraryAsync)({ quality: 0.3, base64: true });
      if (res.canceled) return;
      const a = res.assets[0];
      if (!a.base64 || a.base64.length > 2500000) return Alert.alert('Ảnh quá lớn', 'Hãy chọn ảnh nhỏ hơn.');
      setPhoto(`data:${a.mimeType || 'image/jpeg'};base64,${a.base64}`);
    } catch (e) { Alert.alert('Không lấy được ảnh', e.message); }
  }
  async function send(method) {
    setError('');
    const missing = r.fields.find(([k, , , optional]) => method !== 'DELETE' && !optional && k !== 'password' && values[k] === '');
    if (missing) return setError(`Hãy nhập: ${missing[1]}.`);
    setBusy(true);
    try {
      const body = method === 'DELETE' ? undefined : { ...values, ...(photo.startsWith('data:') ? { photo } : {}) };
      await api(name + (record._id ? '/' + record._id : ''), method, body);
      close();
    } catch (e) { setError(e.message); setBusy(false); }
  }
  return (
    <Page q={q}>
      {() => (
        <>
          <Text style={s.h1}>{record._id ? 'Sửa' : 'Thêm'} {r.title.toLowerCase()}</Text>
          {r.fields.map(([k, label, type, optional]) => {
            if (typeof type === 'object') return <Chips key={k} label={label} options={Object.entries(type)} value={values[k]} onChange={set(k)} />;
            if (type.startsWith('ref:')) return <Chips key={k} label={label} options={[...(optional ? [['', 'Chưa chọn']] : []), ...(q.data[type.slice(4)] || []).filter(o => type !== 'ref:users' || o.role === 'operator').map(o => [o._id, nameOf(o)])]} value={values[k]} onChange={set(k)} />;
            return <Input key={k} label={type === 'date' ? `${label} (năm-tháng-ngày)` : label} value={values[k]} onChangeText={set(k)} keyboardType={type === 'number' ? 'number-pad' : 'default'} secureTextEntry={type === 'password'} multiline={k === 'note' || k === 'notes' || k === 'pendingWork' || k === 'issues'} />;
          })}
          {name === 'logs' ? (
            <View style={{ marginBottom: 12 }}>
              <Text style={s.label}>Ảnh minh chứng</Text>
              <View style={s.actions}><Btn small title="Chụp ảnh" onPress={() => pick(true)} /><Btn small kind="ghost" title="Chọn từ máy" onPress={() => pick(false)} /></View>
              {photo ? <Image source={{ uri: photo }} style={s.photo} resizeMode="cover" /> : null}
            </View>
          ) : null}
          {error ? <Text style={s.error}>{error}</Text> : null}
          <Btn title={busy ? 'Đang lưu…' : 'Lưu'} disabled={busy} onPress={() => send(record._id ? 'PUT' : 'POST')} />
          {record._id ? <Btn kind="danger" title="Xóa" disabled={busy} onPress={() => Alert.alert('Xóa bản ghi?', 'Không khôi phục được.', [{ text: 'Hủy' }, { text: 'Xóa', style: 'destructive', onPress: () => send('DELETE') }])} /> : null}
          <Btn kind="ghost" title="Quay lại" onPress={close} />
        </>
      )}
    </Page>
  );
}

