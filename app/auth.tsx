import { router, useLocalSearchParams } from 'expo-router';
import { useEffect } from 'react';
import { View } from 'react-native';

import { useSessionStore } from '../src/store/session';
import { useTheme } from '../src/theme';

/** 카카오·구글 로그인에서 돌아오는 주소(matcast://auth?code=…). 로그인을 마치고 보던 화면으로 바로 돌아간다 */
export default function AuthReturn() {
  const t = useTheme();
  const { code } = useLocalSearchParams<{ code?: string }>();
  useEffect(() => {
    // 보통은 로그인 버튼이 결과를 받는다(같은 code 는 한 번만 보냄). 그사이 앱이 꺼졌다 켜졌을 때를 위해 여기서도 마친다
    if (code) useSessionStore.getState().finish(`matcast://auth?code=${code}`).catch(() => {});
    if (router.canGoBack()) router.back();
    else router.replace('/');
  }, [code]);
  return <View style={{ flex: 1, backgroundColor: t.bg }} />;
}
