import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, RefreshControl, ScrollView, StatusBar as RNStatusBar, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { C, ROLE, TAG, day, nameOf, today, s } from '../theme';
import { api, getBase, saveSession, setBase } from '../api';
import { Btn, Input, Chips, Tag, Bar, Page } from '../components';
import { useLoad, loadRefs, show } from '../hooks';

export default function Home({ meta, go }) {
  const q = useLoad(async () => {
    const [orders, logs, stops] = await Promise.all([api('orders'), api('logs'), api('stops')]);
    return { orders, logs, stops };
  }, []);
  return (
    <Page q={q}>
      {() => {
        const { orders, logs, stops } = q.data;
        const good = logs.reduce((a, l) => a + l.goodQuantity, 0), bad = logs.reduce((a, l) => a + (l.defectQuantity || 0), 0);
        const stats = [['Lệnh đang chạy', orders.filter(o => o.status === 'in_progress').length, C.v], ['Sản phẩm đạt', good.toLocaleString('vi-VN'), '#059669'], ['Sản phẩm lỗi', bad.toLocaleString('vi-VN'), '#dc2626'], ['Máy đang dừng', stops.filter(x => x.status === 'open').length, '#d97706']];
        return (
          <>
            <Text style={s.muted}>{day(Date.now())} · {ROLE[meta.me.role]}</Text>
            <Text style={s.h1}>Chào {meta.me.name}</Text>
            <View style={s.grid}>{stats.map(([t, n, color]) => (<View key={t} style={[s.stat, { borderTopColor: color }]}><Text style={[s.statNum, { color }]}>{n}</Text><Text style={s.muted}>{t}</Text></View>))}</View>
            <Text style={s.h2}>Làm nhanh</Text>
            <Btn title="Ghi sản lượng" onPress={() => go('logs', {})} />
            <Btn title="Báo dừng máy" kind="ghost" onPress={() => go('stops', {})} />
            <Btn title="Bàn giao ca" kind="ghost" onPress={() => go('handovers', {})} />
          </>
        );
      }}
    </Page>
  );
}

