import React, { useState, useCallback } from 'react';
import { ActivityIndicator, Text, View } from 'react-native';
import { DarkTheme, NavigationContainer, useFocusEffect } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { api } from './api';
import { C, s } from './theme';
import { Btn } from './components';
import { useLoad } from './hooks';
import HomeScreen from './screens/HomeScreen';
import ListScreen from './screens/ListScreen';
import FormScreen from './screens/FormScreen';
import AccountScreen from './screens/AccountScreen';

const Stack = createNativeStackNavigator(), Tabs = createBottomTabNavigator();
const TABS = [['home', 'Tổng quan', '⌂'], ['orders', 'Lệnh', '☰'], ['logs', 'Sản lượng', '▥'], ['stops', 'Dừng máy', '⚠'], ['account', 'Tôi', '☺']];
const goWith = navigation => (name, record) => record ? navigation.navigate('Form', { name, record })
  : TABS.some(t => t[0] === name) ? navigation.navigate('Tabs', { screen: name }) : navigation.navigate('List', { name });

/* Tải lại dữ liệu mỗi khi quay về màn hình */
function useVersion() {
  const [version, setVersion] = useState(0);
  useFocusEffect(useCallback(() => { setVersion(v => v + 1); }, []));
  return version;
}
function TabScreen({ tab, meta, logout, navigation }) {
  const version = useVersion(), go = goWith(navigation);
  if (tab === 'home') return <HomeScreen key={version} meta={meta} go={go} />;
  if (tab === 'account') return <AccountScreen meta={meta} go={go} logout={logout} />;
  return <ListScreen key={version} meta={meta} name={tab} go={go} />;
}
function ListRoute({ meta, route, navigation }) {
  const version = useVersion();
  return <ListScreen key={version} meta={meta} name={route.params.name} go={goWith(navigation)} />;
}

export default function AppNavigator({ logout }) {
  const q = useLoad(() => api('meta'), []);
  if (!q.data) return (<View style={s.center}>{q.busy ? <ActivityIndicator size="large" color={C.v} /> : <View style={{ padding: 24, alignSelf: 'stretch' }}><Text style={s.error}>{q.error}</Text><Btn title="Thử lại" onPress={q.load} /><Btn kind="ghost" title="Đổi máy chủ hoặc tài khoản" onPress={logout} /></View>}</View>);
  const meta = q.data;
  const MainTabs = () => (
    <Tabs.Navigator screenOptions={{ tabBarActiveTintColor: C.v }}>
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Text style={{ fontSize: 20, color }}>{icon}</Text> }}>
          {({ navigation }) => <TabScreen tab={name} meta={meta} logout={logout} navigation={navigation} />}
        </Tabs.Screen>
      ))}
    </Tabs.Navigator>
  );
  return (
    <NavigationContainer theme={{ ...DarkTheme, colors: { ...DarkTheme.colors, primary: C.v, background: C.bg, card: C.white, text: C.ink, border: C.line } }}>
      <Stack.Navigator>
        <Stack.Screen name="Tabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="List" options={{ title: 'Danh sách' }}>{p => <ListRoute {...p} meta={meta} />}</Stack.Screen>
        <Stack.Screen name="Form" options={{ title: 'Biểu mẫu' }}>{({ route, navigation }) => <FormScreen meta={meta} name={route.params.name} record={route.params.record} close={() => navigation.goBack()} />}</Stack.Screen>
      </Stack.Navigator>
    </NavigationContainer>
  );
}
