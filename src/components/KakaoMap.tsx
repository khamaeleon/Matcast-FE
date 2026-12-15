import { forwardRef, useImperativeHandle, useMemo, useRef, type ComponentType, type Ref } from 'react';
import { Platform, StyleSheet } from 'react-native';
import { WebView, type WebViewProps } from 'react-native-webview';

import { buildMapHtml, MAP_BASE_URL, parseMapMessage, script } from '../lib/kakaoMap';
import { KakaoMapFrame, type KakaoMapHandle, type KakaoMapProps } from './KakaoMapFrame';

// react-native-webview 14 의 클래스 타입이 @types/react 19.3 과 맞지 않아(props: never) 함수 컴포넌트 타입으로 본다
const Web = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebView> }>;

export type { KakaoMapHandle } from './KakaoMapFrame';

/** 카카오 지도(앱은 WebView, 웹 버전은 iframe — KakaoMapFrame). 화면은 ref.run('setPlaces', markers) 처럼 지도 함수를 부른다. */
const NativeKakaoMap = forwardRef<KakaoMapHandle, KakaoMapProps>(function NativeKakaoMap({ jsKey, onMessage }, ref) {
  const web = useRef<WebView>(null);
  const html = useMemo(() => buildMapHtml(jsKey), [jsKey]);
  useImperativeHandle(ref, () => ({ run: (fn, ...args) => web.current?.injectJavaScript(script(fn, args)) }), []);
  return (
    <Web
      ref={web}
      style={StyleSheet.absoluteFill}
      originWhitelist={['*']}
      source={{ html, baseUrl: MAP_BASE_URL }}
      javaScriptEnabled
      domStorageEnabled
      setSupportMultipleWindows={false}
      onMessage={(e) => {
        const m = parseMapMessage(e.nativeEvent.data);
        if (m) onMessage(m);
      }}
    />
  );
});

export const KakaoMap = Platform.OS === 'web' ? KakaoMapFrame : NativeKakaoMap;
