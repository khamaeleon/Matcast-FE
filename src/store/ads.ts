import { create } from 'zustand';

import { adsAvailable } from '../ads/config';
import { apiGet } from '../api/client';
import { NO_ADS, parseAds, type AdSettings } from '../lib/ads';

type AdsState = { settings: AdSettings; load: () => Promise<void> };

/** 광고 설정. 앱을 켤 때 한 번 읽고, 켜진 위치가 있을 때만 SDK 를 준비한다. 어디서 실패해도 광고만 안 나온다 */
export const useAdsStore = create<AdsState>((set) => ({
  settings: NO_ADS,
  load: async () => {
    if (!adsAvailable) return;
    try {
      const settings = parseAds((await apiGet<{ ads?: unknown }>('/config')).ads);
      if (!settings.list.enabled && !settings.detail.enabled) return;
      const ads = require('react-native-google-mobile-ads') as typeof import('react-native-google-mobile-ads');
      // 광고 동의(유럽 등 해당 지역에서만 창이 뜬다). 확인에 실패해도 SDK 가 허용하는 광고만 나온다
      await ads.AdsConsent.gatherConsent().catch((e: unknown) => console.warn('[맛캐스트] 광고 동의 확인 실패', e));
      await ads.default().initialize();
      set({ settings });
    } catch (e) {
      console.warn('[맛캐스트] 광고 준비 실패', e);
    }
  },
}));
