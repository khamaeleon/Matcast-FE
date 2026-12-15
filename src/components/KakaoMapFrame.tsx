import { createElement, forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from 'react';

import { buildMapHtml, parseMapMessage, script, type MapMessage } from '../lib/kakaoMap';

export type KakaoMapHandle = { run: (fn: string, ...args: unknown[]) => void };
export type KakaoMapProps = { jsKey: string; onMessage: (m: MapMessage) => void };

/**
 * 웹 버전 카카오 지도: 앱(WebView)과 같은 지도 페이지를 srcdoc iframe 으로 띄운다.
 * srcdoc iframe 은 이 페이지와 같은 origin 이라 함수를 바로 부를 수 있고,
 * 카카오 SDK 도메인 확인에는 이 웹 페이지 주소가 쓰인다(카카오 디벨로퍼스 [플랫폼 > Web] 에 등록된 도메인에서만 지도가 뜬다).
 * 지도 → 앱 메시지는 window.ReactNativeWebView 를 흉내 내 부모 창 postMessage 로 받는다.
 */
const SHIM = '<script>window.ReactNativeWebView={postMessage:function(d){parent.postMessage({matcastMap:d},"*")}};</script>';

export const KakaoMapFrame = forwardRef<KakaoMapHandle, KakaoMapProps>(function KakaoMapFrame({ jsKey, onMessage }, ref) {
  const frame = useRef<HTMLIFrameElement | null>(null);
  const html = useMemo(() => buildMapHtml(jsKey).replace('<head>', `<head>${SHIM}`), [jsKey]);
  const handler = useRef(onMessage);
  handler.current = onMessage;

  useImperativeHandle(ref, () => ({
    run: (fn, ...args) => {
      const win = frame.current?.contentWindow as (Window & { eval?: (code: string) => unknown }) | null | undefined;
      try { win?.eval?.(script(fn, args)); } catch {}
    },
  }), []);

  useEffect(() => {
    const listen = (e: MessageEvent) => {
      if (e.source !== frame.current?.contentWindow) return;
      const data = (e.data as { matcastMap?: unknown } | null)?.matcastMap;
      if (typeof data !== 'string') return;
      const m = parseMapMessage(data);
      if (m) handler.current(m);
    };
    window.addEventListener('message', listen);
    return () => window.removeEventListener('message', listen);
  }, []);

  return createElement('iframe', {
    ref: frame,
    srcDoc: html,
    title: '지도',
    allow: 'geolocation',
    style: { position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0, display: 'block' },
  });
});
