import AsyncStorage from '@react-native-async-storage/async-storage';

/** 조각 수를 적어 두는 자리. 조각은 뒤에 `:0`, `:1` … */
export const CACHE_KEY = 'matcast:places:v3';
const PREFIX = 'matcast:places:';
/** 한 조각의 글자 수. 안드로이드는 저장된 한 줄이 2MB 를 넘으면 못 읽는다(한글 한 글자 3바이트) */
export const CHUNK = 500_000;

const partKey = (i: number) => `${CACHE_KEY}:${i}`;

/** 기기에 저장해 둔 서버 응답 글자 그대로(다음에 받은 것과 같은지 바로 견줄 수 있게). 없거나 조각이 모자라면 null */
export async function readPlacesCache(): Promise<string | null> {
  const count = Number(await AsyncStorage.getItem(CACHE_KEY));
  if (!count) return null;
  const parts = await AsyncStorage.multiGet(Array.from({ length: count }, (_, i) => partKey(i)));
  if (parts.some(([, v]) => v == null)) return null;
  return parts.map(([, v]) => v).join('');
}

export async function writePlacesCache(text: string): Promise<void> {
  // 저장 공간(기본 6MB)을 차지하는 예전 것(v1·v2)을 먼저 지운다
  const old = (await AsyncStorage.getAllKeys()).filter((k) => k.startsWith(PREFIX) && !k.startsWith(CACHE_KEY));
  if (old.length) await AsyncStorage.multiRemove(old);
  const parts: [string, string][] = [];
  for (let at = 0; at < text.length;) {
    let end = Math.min(at + CHUNK, text.length);
    // 이모지처럼 두 칸짜리 글자의 가운데를 자르면 저장할 때 깨진다
    const last = text.charCodeAt(end - 1);
    if (end < text.length && last >= 0xd800 && last <= 0xdbff) end -= 1;
    parts.push([partKey(parts.length), text.slice(at, end)]);
    at = end;
  }
  await AsyncStorage.multiSet([...parts, [CACHE_KEY, String(parts.length)]]);
}
