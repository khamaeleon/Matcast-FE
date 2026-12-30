import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import { Platform } from 'react-native';

import { useSoundStore } from '../store/sound';

/** 스플래시 파일 길이(3초)보다 넉넉히 — 다 울린 뒤 치운다 */
const RELEASE = 4000;
/** 보글보글을 멈출 때 줄어드는 단계 — 25ms 씩 0.25초. 뚝 끊기지 않게 */
const FADE_STEPS = 10;

/**
 * 소리 파일을 불러온다. wait(ms) 안에 못 불러오면 소리 없이 간다(null) — 늦은 소리는 화면과 어긋난다.
 * 무음·진동 모드에서는 울리지 않고, 듣던 음악은 멈추지 않는다. 웹은 브라우저가 자동 재생을 막아 소리가 없다.
 */
async function load(source: number, wait: number): Promise<AudioPlayer | null> {
  if (Platform.OS === 'web') return null;
  let player: AudioPlayer | undefined;
  try {
    await useSoundStore.getState().hydrate();
    if (!useSoundStore.getState().on) return null;
    await setAudioModeAsync({ playsInSilentMode: false, interruptionMode: 'mixWithOthers', shouldPlayInBackground: false });
    const p = (player = createAudioPlayer(source));
    for (let t = 0; !p.isLoaded && t < wait; t += 20) await new Promise((r) => setTimeout(r, 20));
    if (p.isLoaded) return p;
    p.remove();
  } catch (e) {
    console.warn('[맛캐스트] 소리 준비 실패', e);
    player?.remove();
  }
  return null;
}

/** 스플래시 소리를 준비해 재생 함수를 준다(못 쓰면 null). 움직임과 같은 순간에 부른다 */
export async function prepareSplashSound(): Promise<(() => void) | null> {
  const p = await load(require('../../assets/sounds/splash.m4a'), 350);
  if (!p) return null;
  return () => {
    p.play();
    setTimeout(() => p.remove(), RELEASE);
  };
}

/** 소개 화면의 보글보글(4초, 끝에서 저절로 잦아듦). 돌려준 함수를 부르면 짧게 줄이며 멈춘다 */
export function playSimmer(): () => void {
  let stopped = false;
  const ready = load(require('../../assets/sounds/simmer.m4a'), 1500).then((p) => {
    if (!stopped) p?.play();
    return p;
  });
  return () => {
    if (stopped) return;
    stopped = true;
    ready.then((p) => {
      if (!p) return;
      let left = FADE_STEPS;
      const timer = setInterval(() => {
        left -= 1;
        if (left > 0) p.volume = left / FADE_STEPS;
        else {
          clearInterval(timer);
          p.remove();
        }
      }, 25);
    });
  };
}
