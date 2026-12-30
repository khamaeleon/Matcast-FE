import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

import { useSoundStore } from '../store/sound';

/** 소리 파일을 기다리는 시간(ms). 넘으면 움직임과 어긋나므로 이번에는 소리 없이 간다 */
const WAIT = 350;
/** 파일 길이(3초)보다 넉넉히 — 다 울린 뒤 치운다 */
const RELEASE = 4000;

/**
 * 스플래시 소리를 준비해 재생 함수를 준다(못 쓰면 null). 움직임과 같은 순간에 부른다.
 * 무음·진동 모드에서는 울리지 않고, 듣던 음악은 멈추지 않는다. 웹은 브라우저가 자동 재생을 막아 소리가 없다.
 */
export async function prepareSplashSound(): Promise<(() => void) | null> {
  if (Platform.OS === 'web') return null;
  let player: AudioPlayer | undefined;
  try {
    await useSoundStore.getState().hydrate();
    if (!useSoundStore.getState().on) return null;
    await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false });
    const p = (player = createAudioPlayer(require('../../assets/sounds/splash.m4a')));
    for (let t = 0; !p.isLoaded && t < WAIT; t += 20) await new Promise((r) => setTimeout(r, 20));
    if (!p.isLoaded) {
      p.remove();
      return null;
    }
    return () => {
      p.play();
      setTimeout(() => p.remove(), RELEASE);
    };
  } catch (e) {
    console.warn('[맛캐스트] 스플래시 소리 준비 실패', e);
    player?.remove();
    return null;
  }
}
