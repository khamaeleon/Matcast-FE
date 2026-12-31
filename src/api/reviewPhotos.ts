import { ImageManipulator, SaveFormat, type ImageRef } from 'expo-image-manipulator';
import { launchImageLibraryAsync } from 'expo-image-picker';

import { base64Bytes, centerSquare, fit, LARGE, THUMB } from '../lib/reviewPhotos';
import { ApiError, request } from './client';
import type { ReviewPhoto } from './reviews';

const UPLOAD_TIMEOUT_MS = 40_000;

/** 휴대폰 사진첩에서 고른다(시스템 사진 고르기라 사진 권한이 필요 없다). 취소하면 빈 목록 */
export async function pickPhotos(left: number): Promise<string[]> {
  const r = await launchImageLibraryAsync({ mediaTypes: ['images'], allowsMultipleSelection: left > 1, selectionLimit: left, orderedSelection: true });
  return r.canceled ? [] : r.assets.map((a) => a.uri);
}

/** 정해진 크기 안에 들 때까지 화질을 낮춰 JPEG 로 만든다. 새로 만든 파일이라 원본의 촬영 위치·기기 정보는 남지 않는다 */
async function jpeg(image: ImageRef, bytes: number): Promise<string> {
  for (const compress of [0.8, 0.6, 0.4, 0.2]) {
    const { base64 } = await image.saveAsync({ format: SaveFormat.JPEG, base64: true, compress });
    if (base64 && base64Bytes(base64) <= bytes) return base64;
  }
  throw new ApiError('사진이 너무 커요. 다른 사진을 골라 주세요');
}

/** 고른 사진을 줄여서 올린다. 큰 사진 하나와 목록용 정사각형 하나 */
export async function uploadPhoto(uri: string, token: string): Promise<ReviewPhoto> {
  const refs: ImageRef[] = [];
  const keep = (r: ImageRef) => { refs.push(r); return r; };
  let body: { large: string; thumb: string };
  try {
    const full = keep(await ImageManipulator.manipulate(uri).renderAsync());
    const large = keep(await ImageManipulator.manipulate(full).resize(fit(full.width, full.height, LARGE.side)).renderAsync());
    const square = centerSquare(large.width, large.height);
    const thumb = keep(await ImageManipulator.manipulate(large).crop(square).resize(fit(square.width, square.height, THUMB.side)).renderAsync());
    body = { large: await jpeg(large, LARGE.bytes), thumb: await jpeg(thumb, THUMB.bytes) };
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError('이 사진은 올릴 수 없어요. 다른 사진을 골라 주세요');
  } finally {
    refs.forEach((r) => r.release());
  }
  return request<ReviewPhoto>('POST', '/review-photos', { token, body, timeout: UPLOAD_TIMEOUT_MS });
}
