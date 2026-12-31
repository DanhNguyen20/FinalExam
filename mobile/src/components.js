import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, RefreshControl, ScrollView, StatusBar as RNStatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { C, ROLE, TAG, day, nameOf, today, s } from './theme';
export function Btn({ title, onPress, kind = 'main', disabled, small }) {
  return (
    <TouchableOpacity accessibilityRole="button" disabled={disabled} onPress={onPress} style={[s.btn, kind === 'ghost' && s.ghost, kind === 'danger' && s.danger, small && s.small, disabled && { opacity: 0.5 }]}>
      <Text style={[s.btnText, kind === 'ghost' && { color: C.ink }, kind === 'danger' && { color: C.red }, small && { fontSize: 13 }]}>{title}</Text>
    </TouchableOpacity>
  );
}
export function Input({ label, ...props }) {
  return (<View style={{ marginBottom: 12 }}><Text style={s.label}>{label}</Text><TextInput style={[s.input, props.multiline && { minHeight: 80, textAlignVertical: 'top' }]} placeholderTextColor="#a5a3bd" {...props} /></View>);
}
export function Chips({ label, options, value, onChange }) {
  return (
    <View style={{ marginBottom: 12 }}>
      {label ? <Text style={s.label}>{label}</Text> : null}
      <View style={s.chips}>
        {options.map(([k, t]) => (<TouchableOpacity key={k} onPress={() => onChange(k)} style={[s.chip, value === k && s.chipOn]}><Text style={{ color: value === k ? C.white : C.ink }}>{t}</Text></TouchableOpacity>))}
        {!options.length ? <Text style={s.muted}>Chưa có lựa chọn nào.</Text> : null}
      </View>
    </View>
  );
}
export function Tag({ value, text }) {
  const [bg, fg] = TAG[value] || ['#f1f5f9', '#475569'];
  return <Text style={[s.tag, { backgroundColor: bg, color: fg }]}>{text}</Text>;
}
export const Bar = ({ p }) => (<View style={s.bar}><View style={[s.barFill, { width: `${p}%` }]} /></View>);

export function Page({ q, children }) {
  return (
    <ScrollView style={{ flex: 1 }} contentContainerStyle={{ padding: 16, paddingBottom: 40 }} keyboardShouldPersistTaps="handled" refreshControl={q ? <RefreshControl refreshing={q.busy && !!q.data} onRefresh={q.load} /> : undefined}>
      {q && q.error ? <View style={s.errorBox}><Text style={{ color: C.red }}>{q.error}</Text><Btn small title="Thử lại" kind="ghost" onPress={q.load} /></View> : null}
      {q && !q.data ? (q.busy ? <ActivityIndicator size="large" color={C.v} style={{ marginTop: 40 }} /> : null) : children()}
    </ScrollView>
  );
}

