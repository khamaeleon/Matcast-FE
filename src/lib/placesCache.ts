import AsyncStorage from '@react-native-async-storage/async-storage';

import type { Place } from '../api/places';

/** 조각 수를 적어 두는 자리. 조각은 뒤에 `:0`, `:1` … */
export const CACHE_KEY = 'matcast:places:v2';
/** 한 줄로 저장하던 예전 자리 — 2MB 를 넘으면 안드로이드가 읽지 못했다 */
const OLD_KEY = 'matcast:places:v1';
/** 한 조각에 넣는 가게 수. 안드로이드는 저장된 한 줄이 2MB 를 넘으면 못 읽는다(가게 하나 약 0.7KB) */
export const CHUNK = 500;

const partKey = (i: number) => `${CACHE_KEY}:${i}`;

/** 기기에 저장해 둔 가게 목록. 없거나 조각이 모자라면 null */
export async function readPlacesCache(): Promise<Place[] | null> {
  const count = Number(await AsyncStorage.getItem(CACHE_KEY));
  if (!count) return null;
  const parts = await AsyncStorage.multiGet(Array.from({ length: count }, (_, i) => partKey(i)));
  if (parts.some(([, v]) => v == null)) return null;
  return parts.flatMap(([, v]) => JSON.parse(v!) as Place[]);
}

export async function writePlacesCache(places: Place[]): Promise<void> {
  // 저장 공간(기본 6MB)을 차지하는 예전 것을 먼저 지운다
  await AsyncStorage.removeItem(OLD_KEY);
  const parts: [string, string][] = [];
  for (let i = 0; i * CHUNK < places.length; i += 1) parts.push([partKey(i), JSON.stringify(places.slice(i * CHUNK, (i + 1) * CHUNK))]);
  await AsyncStorage.multiSet([...parts, [CACHE_KEY, String(parts.length)]]);
}
