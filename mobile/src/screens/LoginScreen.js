import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, RefreshControl, ScrollView, StatusBar as RNStatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { C, ROLE, TAG, day, nameOf, today, s } from '../theme';
import { api, getBase, saveSession, setBase } from '../api';
import { Btn, Input, Chips, Tag, Bar, Page } from '../components';
import { useLoad, loadRefs, show } from '../hooks';

export default function Login({ onDone }) {
  const [register, setRegister] = useState(false);
  const [url, setUrl] = useState(getBase());
  const [fullName, setName] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false), [error, setError] = useState('');
  async function submit() {
    setError('');
    if (!url.trim()) return setError('Nhập địa chỉ máy chủ.');
    setBusy(true);
    try {
      setBase(url);
      if (register) {
        await api('register', 'POST', { fullName, email, password });
        setRegister(false); Alert.alert('Đăng ký thành công', 'Mời bạn đăng nhập.');
      } else {
        const r = await api('login', 'POST', { email: email.trim(), password });
        await saveSession(r.token); onDone();
      }
    } catch (e) { setError(e.message); }
    setBusy(false);
  }
  return (
    <ScrollView style={{ flex: 1, backgroundColor: '#eaf1ff' }} contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end' }} keyboardShouldPersistTaps="handled">
      <View style={{ padding: 24 }}>
        <Text style={s.logo}>Factory<Text style={{ color: C.c }}>Plan</Text></Text>
        <Text style={{ color: C.muted, fontSize: 16, marginTop: 6 }}>Vào ca thôi.</Text>
      </View>
      <View style={s.sheet}>
        <Text style={s.h1}>{register ? 'Đăng ký công nhân' : 'Đăng nhập'}</Text>
        <Input label="Địa chỉ máy chủ" value={url} onChangeText={setUrl} placeholder="192.168.1.10:3000 hoặc https://..." autoCapitalize="none" autoCorrect={false} keyboardType="url" />
        {register ? <Input label="Họ tên" value={fullName} onChangeText={setName} /> : null}
        <Input label="Email" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
        <Input label="Mật khẩu" value={password} onChangeText={setPassword} secureTextEntry />
        {error ? <Text style={s.error}>{error}</Text> : null}
        <Btn title={busy ? 'Đang xử lý…' : register ? 'Đăng ký' : 'Đăng nhập'} onPress={submit} disabled={busy} />
        <Btn kind="ghost" title={register ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký'} onPress={() => { setRegister(!register); setError(''); }} />
      </View>
    </ScrollView>
  );
}

