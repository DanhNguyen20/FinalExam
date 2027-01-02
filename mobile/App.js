import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, KeyboardAvoidingView, Platform, StatusBar as RNStatusBar, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { clearSession, restore, setOnExpired } from './src/api';
import { C, s } from './src/theme';
import AppNavigator from './src/navigation';
import LoginScreen from './src/screens/LoginScreen';

export default function App() {
  const [signed, setSigned] = useState(null);
  const logout = useCallback(async () => { await clearSession(); setSigned(false); }, []);
  useEffect(() => { setOnExpired(logout); restore().then(setSigned).catch(() => setSigned(false)); }, [logout]);
  return (
    <SafeAreaProvider>
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: C.bg }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <RNStatusBar barStyle="light-content" backgroundColor={C.white} />
      {signed === null ? <View style={s.center}><ActivityIndicator size="large" color={C.v} /></View> : signed ? <AppNavigator logout={logout} /> : <LoginScreen onDone={() => setSigned(true)} />}
    </KeyboardAvoidingView>
    </SafeAreaProvider>
  );
}

