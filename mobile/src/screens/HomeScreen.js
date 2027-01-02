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
        const stats = [['Lệnh đang chạy', orders.filter(o => o.status === 'in_progress').length, C.v], ['Sản phẩm đạt', good.toLocaleString('vi-VN'), '#3fd49a'], ['Sản phẩm lỗi', bad.toLocaleString('vi-VN'), C.p], ['Máy đang dừng', stops.filter(x => x.status === 'open').length, '#f0a94b']];
        return (
          <>
            <Text style={s.muted}>{day(Date.now())} · {ROLE[meta.me.role]}</Text>
            <Text style={s.h1}>Chào {meta.me.name}</Text>
            <View style={s.grid}>{stats.map(([t, n, color]) => (<View key={t} style={[s.stat, { borderTopColor: color }]}><Text style={[s.statNum, { color }]}>{n}</Text><Text style={s.muted}>{t}</Text></View>))}</View>
            <Text style={s.h2}>Lệnh cần chú ý</Text>
            {(() => {
              const risk = orders.filter(o => !['completed', 'cancelled', 'draft'].includes(o.status)).map(o => {
                const done = logs.filter(l => l.order === o._id).reduce((a, l) => a + l.goodQuantity, 0);
                return { o, left: Math.max(0, o.quantity - done), days: Math.ceil((new Date(o.plannedEnd) - Date.now()) / 864e5) };
              }).filter(x => x.left && x.days <= 3).sort((a, b) => a.days - b.days).slice(0, 4);
              return risk.length ? risk.map(({ o, left, days }) => (
                <TouchableOpacity key={o._id} style={[s.card, { borderLeftWidth: 4, borderLeftColor: days < 0 ? C.p : C.v }]} onPress={() => go('orders')}>
                  <Text style={s.cardTitle}>{o.orderCode} {o.productName}</Text>
                  <Text style={s.muted}>Còn {left.toLocaleString('vi-VN')} sản phẩm, {days < 0 ? `quá hạn ${-days} ngày` : days === 0 ? 'đến hạn hôm nay' : `còn ${days} ngày`}</Text>
                </TouchableOpacity>
              )) : <Text style={s.muted}>Không có lệnh nào sắp đến hạn.</Text>;
            })()}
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

