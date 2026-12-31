import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, RefreshControl, ScrollView, StatusBar as RNStatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { C, ROLE, TAG, day, nameOf, today, s } from '../theme';
import { api, getBase, saveSession, setBase } from '../api';
import { Btn, Input, Chips, Tag, Bar, Page } from '../components';
import { useLoad, loadRefs, show } from '../hooks';

export default function List({ meta, name, go }) {
  const r = meta.resources.find(x => x.key === name);
  const [term, setTerm] = useState(''), [working, setWorking] = useState('');
  const q = useLoad(async () => {
    const [rows, refs, logs] = await Promise.all([api(name), loadRefs(meta.resources), name === 'orders' ? api('logs') : []]);
    return { rows, refs, logs };
  }, [name]);
  async function act(x, what) {
    setWorking(x._id);
    try { await api(`action/${name}/${x._id}`, 'POST', { do: what }); await q.load(); }
    catch (e) { Alert.alert('Không thực hiện được', e.message); }
    setWorking('');
  }
  return (
    <Page q={q}>
      {() => {
        const { rows, refs, logs } = q.data;
        const list = rows.filter(x => r.fields.map(f => show(refs, f, x[f[0]])).join(' ').toLowerCase().includes(term.toLowerCase()));
        return (
          <>
            <Text style={s.h1}>{r.title}</Text>
            <Input label="Tìm kiếm" value={term} onChangeText={setTerm} />
            {r.write ? <Btn title="+ Thêm mới" onPress={() => go(name, {})} /> : null}
            {!list.length ? <Text style={[s.muted, { textAlign: 'center', marginTop: 30 }]}>Chưa có dữ liệu.</Text> : null}
            {list.map(x => {
              const state = r.fields.find(f => f[0] === 'status');
              const p = name === 'orders' ? Math.min(100, Math.round(logs.filter(l => l.order === x._id).reduce((a, l) => a + l.goodQuantity, 0) * 100 / x.quantity)) : 0;
              const open = name === 'orders' && !['completed', 'cancelled'].includes(x.status);
              return (
                <View key={x._id} style={s.card}>
                  <View style={s.row}><Text style={s.cardTitle}>{show(refs, r.fields[0], x[r.fields[0][0]])}</Text>{state ? <Tag value={x.status} text={show(refs, state, x.status)} /> : null}</View>
                  {r.fields.slice(1).filter(f => f[0] !== 'status' && f[2] !== 'password' && x[f[0]] !== undefined && x[f[0]] !== '' && x[f[0]] !== null).slice(0, 4).map(f => (<View key={f[0]} style={s.row}><Text style={s.muted}>{f[1]}</Text><Text style={s.value}>{show(refs, f, x[f[0]])}</Text></View>))}
                  {name === 'orders' ? <><Bar p={p} /><Text style={s.muted}>Hoàn thành {p}%</Text></> : null}
                  <View style={s.actions}>
                    {open ? <Btn small disabled={!!working} title={x.status === 'in_progress' ? 'Tạm dừng' : 'Bắt đầu'} onPress={() => act(x, x.status === 'in_progress' ? 'pause' : 'start')} /> : null}
                    {open ? <Btn small kind="ghost" disabled={!!working} title="Hoàn thành" onPress={() => Alert.alert('Hoàn thành lệnh?', x.orderCode, [{ text: 'Hủy' }, { text: 'Hoàn thành', onPress: () => act(x, 'done') }])} /> : null}
                    {name === 'stops' && x.status === 'open' ? <Btn small disabled={!!working} title="Đã xử lý" onPress={() => act(x, 'close')} /> : null}
                    {r.write ? <Btn small kind="ghost" title="Sửa" onPress={() => go(name, x)} /> : null}
                  </View>
                </View>
              );
            })}
          </>
        );
      }}
    </Page>
  );
}

