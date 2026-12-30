import { useEffect, useMemo, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Easing } from 'react-native';

/** 휴대폰의 '동작 줄이기' — 앱이 켜질 때 한 번 읽고, 바뀌면 따라간다 */
let reduced = false;
const listeners = new Set<(v: boolean) => void>();
const update = (v: boolean) => {
  reduced = v;
  listeners.forEach((f) => f(v));
};
AccessibilityInfo.isReduceMotionEnabled?.().then(update).catch(() => {});
AccessibilityInfo.addEventListener?.('reduceMotionChanged', update);

export function useReduceMotion(): boolean {
  const [v, setV] = useState(reduced);
  useEffect(() => {
    listeners.add(setV);
    setV(reduced);
    return () => {
      listeners.delete(setV);
    };
  }, []);
  return v;
}

/** 바닥에서 떠올라 제자리에 — 처음 나타날 때 한 번. delay 로 차례를 준다. on=false 면 처음부터 제자리 */
export function useRise(on: boolean, delay = 0) {
  const v = useRef(new Animated.Value(on && !reduced ? 0 : 1)).current;
  useEffect(() => {
    if (!on || reduced) return v.setValue(1);
    const a = Animated.timing(v, { toValue: 1, duration: 420, delay, easing: Easing.out(Easing.back(1.4)), useNativeDriver: true });
    a.start();
    return () => a.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 처음 한 번만
  }, []);
  return { opacity: v.interpolate({ inputRange: [0, 0.6], outputRange: [0, 1], extrapolate: 'clamp' }), transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }] };
}

/** on 이 켜질 때 위에서 톡 내려앉는다(처음 그릴 때와 꺼질 때는 가만히) */
export function useDrop(on: boolean) {
  const v = useRef(new Animated.Value(1)).current;
  const last = useRef(on);
  useEffect(() => {
    const was = last.current;
    last.current = on;
    if (!on || was || reduced) return;
    v.setValue(0);
    const a = Animated.spring(v, { toValue: 1, stiffness: 420, damping: 17, mass: 0.8, useNativeDriver: true });
    a.start();
    return () => {
      a.stop();
      v.setValue(1);
    };
  }, [on, v]);
  return { transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) }, { scale: v.interpolate({ inputRange: [0, 1], outputRange: [1.08, 1] }) }] };
}

/** on 이 켜질 때만 통 튄다(끄면 바로) */
export function usePop(on: boolean) {
  const v = useRef(new Animated.Value(1)).current;
  const last = useRef(on);
  useEffect(() => {
    const was = last.current;
    last.current = on;
    if (!on || was || reduced) return v.setValue(1);
    v.setValue(0.6);
    const a = Animated.spring(v, { toValue: 1, stiffness: 500, damping: 12, mass: 0.7, useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [on, v]);
  return { transform: [{ scale: v }] };
}

/** on 이 켜질 때 도장처럼 크게 내려와 찍힌다. 이미 찍혀 있으면(처음 그릴 때) 그대로 기울어진 모습 */
export function useStamp(on: boolean) {
  const v = useRef(new Animated.Value(1)).current;
  const last = useRef(on);
  useEffect(() => {
    const was = last.current;
    last.current = on;
    if (!on || was || reduced) return v.setValue(1);
    v.setValue(0);
    const a = Animated.timing(v, { toValue: 1, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: true });
    a.start();
    return () => a.stop();
  }, [on, v]);
  const at = [0, 0.6, 1];
  return {
    opacity: v.interpolate({ inputRange: [0, 0.4], outputRange: [0, 1], extrapolate: 'clamp' }),
    transform: [
      { scale: v.interpolate({ inputRange: at, outputRange: [2.4, 0.9, 1] }) },
      { rotate: v.interpolate({ inputRange: at, outputRange: ['8deg', '-16deg', '-14deg'] }) },
    ],
  };
}

/** 김 count 줄기 — 차례를 두고 올라가며 옅어진다. 쉬는 동안(active=false)과 '동작 줄이기' 에서는 가만히 떠 있다 */
export function useSteam(active: boolean, count: number) {
  const still = useReduceMotion() || !active;
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) return;
    v.setValue(0);
    const a = Animated.loop(Animated.timing(v, { toValue: 1, duration: 2600, easing: Easing.linear, useNativeDriver: true }));
    a.start();
    return () => a.stop();
  }, [still, v]);
  return useMemo(
    () => Array.from({ length: count }, (_, i) => {
      if (still) return { opacity: 0.7, transform: [{ translateY: 0 }] };
      const p = Animated.modulo(Animated.add(v, i / count), 1);
      return {
        opacity: p.interpolate({ inputRange: [0, 0.45, 1], outputRange: [0, 0.85, 0] }),
        transform: [{ translateY: p.interpolate({ inputRange: [0, 1], outputRange: [10, -12] }) }],
      };
    }),
    [still, v, count],
  );
}
