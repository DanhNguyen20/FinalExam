import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, RefreshControl, ScrollView, StatusBar as RNStatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { C, ROLE, TAG, day, nameOf, today, s } from '../theme';
import { api, getBase, saveSession, setBase } from '../api';
import { Btn, Input, Chips, Tag, Bar, Page } from '../components';
import { useLoad, loadRefs, show } from '../hooks';

export default function Account({ meta, go, logout }) {
  const [current, setCurrent] = useState(''), [next, setNext] = useState('');
  async function change() {
    try { await api('password', 'POST', { current, next }); setCurrent(''); setNext(''); Alert.alert('Đã đổi mật khẩu'); }
    catch (e) { Alert.alert('Không đổi được', e.message); }
  }
  return (
    <Page>
      {() => (
        <>
          <Text style={s.h1}>{meta.me.name}</Text>
          <Text style={s.muted}>{ROLE[meta.me.role]} · {getBase()}</Text>
          <Text style={s.h2}>Xem thêm</Text>
          {meta.resources.filter(r => ['operations', 'centers', 'users', 'handovers'].includes(r.key)).map(r => <Btn key={r.key} kind="ghost" title={r.title} onPress={() => go(r.key)} />)}
          <Text style={s.h2}>Đổi mật khẩu</Text>
          <Input label="Mật khẩu hiện tại" value={current} onChangeText={setCurrent} secureTextEntry />
          <Input label="Mật khẩu mới (từ 6 ký tự)" value={next} onChangeText={setNext} secureTextEntry />
          <Btn title="Đổi mật khẩu" onPress={change} />
          <Btn kind="danger" title="Đăng xuất" onPress={logout} />
        </>
      )}
    </Page>
  );
}

