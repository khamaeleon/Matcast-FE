import { forwardRef, useImperativeHandle, useMemo, useRef, type ComponentType, type Ref } from 'react';
import { StyleSheet } from 'react-native';
import { WebView, type WebViewProps } from 'react-native-webview';

import { buildMapHtml, MAP_BASE_URL, parseMapMessage, script, type MapMessage } from '../lib/kakaoMap';

// react-native-webview 14 의 클래스 타입이 @types/react 19.3 과 맞지 않아(props: never) 함수 컴포넌트 타입으로 본다
const Web = WebView as unknown as ComponentType<WebViewProps & { ref?: Ref<WebView> }>;

export type KakaoMapHandle = { run: (fn: string, ...args: unknown[]) => void };

type Props = { jsKey: string; onMessage: (m: MapMessage) => void };

/** 카카오 지도(WebView). 화면은 ref.run('setPlaces', markers) 처럼 지도 함수를 부른다. */
export const KakaoMap = forwardRef<KakaoMapHandle, Props>(function KakaoMap({ jsKey, onMessage }, ref) {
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
