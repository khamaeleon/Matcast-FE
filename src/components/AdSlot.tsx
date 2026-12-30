import { adsAvailable } from '../ads/config';
import { useAdsStore } from '../store/ads';

/** 실제 광고 화면(AdMob). 네이티브 모듈이 없는 웹 등에서는 불러오지 않는다(require 를 조건 안에) */
const AdMob = adsAvailable ? (require('../ads/AdMobViews') as typeof import('../ads/AdMobViews')) : null;

/** 목록 탭의 광고 칸. 위치는 lib/ads 의 withAds */
export const ListAdSlot = ({ slot, near }: { slot: number; near: boolean }) => (AdMob ? <AdMob.ListAd slot={slot} near={near} /> : null);

/** 가게 상세의 광고 칸 */
export function DetailAdSlot() {
  const on = useAdsStore((s) => s.settings.detail.enabled);
  return AdMob && on ? <AdMob.DetailAd /> : null;
}
