import { useEffect, useState } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';
import { NativeAd, NativeAdView, NativeAsset, NativeAssetType, NativeMediaAspectRatio, NativeMediaView, TestIds } from 'react-native-google-mobile-ads';

import type { AdArea } from '../lib/ads';
import { useAdsStore } from '../store/ads';
import { cardShadow, font, radius, tight, useTheme } from '../theme';

/**
 * 실제 AdMob 네이티브 광고 화면. 네이티브 모듈을 바로 import 하므로 AdSlot 이 모듈이 있을 때만 불러온다.
 * 카드 모양은 앱과 맞추되 '광고' 표시를 붙이고, 버튼은 길찾기와 다른 색으로 한다(가게로 오해하지 않게).
 * 오른쪽 위에는 SDK 가 AdChoices 표시를 그리므로 비워 둔다.
 */
async function request(area: AdArea): Promise<NativeAd | null> {
  const { settings } = useAdsStore.getState();
  // 개발 중에는 늘 테스트 광고 — 실제 광고를 직접 보거나 누르면 계정이 정지될 수 있다
  const unit = __DEV__ || settings.test ? TestIds.NATIVE : settings[area].androidUnit;
  try {
    return await NativeAd.createForAdRequest(unit, { aspectRatio: area === 'list' ? NativeMediaAspectRatio.SQUARE : NativeMediaAspectRatio.LANDSCAPE });
  } catch (e) {
    console.warn('[맛캐스트] 광고를 받지 못함', e); // 광고 재고 없음 등 — 칸을 없앤다
    return null;
  }
}

/**
 * 목록 광고는 칸 번호별로 앱 전체에서 받아 두고 다시 쓴다. 목록은 멀리 지나간 칸을 지웠다 다시 만들어서,
 * 칸이 직접 들고 있으면 스크롤할 때마다 새로 요청하게 된다. 구글 권장대로 1시간이 지나면 새로 받고, 못 받았으면 1분 뒤부터 다시 요청한다.
 */
type Entry = { ad: NativeAd | null; at: number };
const cache = new Map<number, Entry>();
const loading = new Map<number, Promise<NativeAd | null>>();
/** 아직 쓸 수 있는 결과(못 받은 것도 1분 동안은 결과다). 없으면 undefined */
const fresh = (slot: number): Entry | undefined => {
  const e = cache.get(slot);
  return e && Date.now() - e.at < (e.ad ? 60 : 1) * 60_000 ? e : undefined;
};

function slotAd(slot: number): Promise<NativeAd | null> {
  const kept = fresh(slot);
  if (kept) return Promise.resolve(kept.ad);
  const old = cache.get(slot)?.ad;
  const running = loading.get(slot);
  if (running) return running;
  const next = request('list').then((ad) => {
    cache.set(slot, { ad, at: Date.now() });
    loading.delete(slot);
    // 옛 광고는 칸이 새 광고로 바꿔 그린 뒤에 정리한다
    if (old) setTimeout(() => old.destroy(), 2_000);
    return ad;
  });
  loading.set(slot, next);
  return next;
}

/** undefined = 받는 중, null = 못 받음 */
type Loaded = NativeAd | null | undefined;

/** 목록 탭의 광고 카드. near = 곧 화면에 들어올 차례 — 그 전에는 요청하지 않는다(보이지 않는 광고 요청을 줄임) */
export function ListAd({ slot, near }: { slot: number; near: boolean }) {
  const [ad, setAd] = useState<Loaded>(() => fresh(slot)?.ad);
  useEffect(() => {
    if (!near) return;
    let alive = true;
    slotAd(slot).then((next) => alive && setAd(next));
    return () => { alive = false; };
  }, [slot, near]);
  if (!near && !ad) return null;
  return <AdCard ad={ad} area="list" />;
}

/** 가게 상세의 광고 카드. 화면을 열 때마다 새로 받고 닫으면 정리한다 */
export function DetailAd() {
  const [ad, setAd] = useState<Loaded>(undefined);
  useEffect(() => {
    let alive = true;
    let mine: NativeAd | null = null;
    request('detail').then((next) => {
      if (!alive) return next?.destroy();
      mine = next;
      setAd(next);
    });
    return () => {
      alive = false;
      mine?.destroy();
    };
  }, []);
  return <AdCard ad={ad} area="detail" />;
}

/** 받는 동안은 같은 높이의 빈 칸(광고가 늦게 끼어들어 손가락 밑으로 들어오지 않게), 못 받으면 칸을 없앤다 */
function AdCard({ ad, area }: { ad: Loaded; area: AdArea }) {
  const t = useTheme();
  const list = area === 'list';
  if (ad === null) return null;
  const media = !!ad && (!!ad.mediaContent?.hasVideoContent || !!ad.images?.length); // 이미지 없이 글자만 오는 광고도 있다
  const box = [styles.card, list ? styles.listCard : styles.detailCard, list ? styles.listMin : !ad || media ? styles.detailMin : null, { backgroundColor: ad ? t.card : t.soft }, ad ? cardShadow(t) : null];
  if (!ad) return <View style={box} accessibilityElementsHidden importantForAccessibility="no-hide-descendants" />;

  const label = (
    <View style={[styles.label, { backgroundColor: t.soft }]}><Text maxFontSizeMultiplier={1.2} style={[styles.labelText, { color: t.sub }]}>광고</Text></View>
  );
  // 크기를 직접 준다: 크기가 0 이면 Android 에서 이미지가 안 붙는다. 라이브러리가 넣는 aspectRatio 는 덮어쓴다
  const picture = media ? (
    <View style={[list ? styles.listMedia : styles.detailMedia, { backgroundColor: t.soft }]}><NativeMediaView resizeMode="contain" style={styles.fill} /></View>
  ) : null;
  const icon = ad.icon?.url ? (
    <NativeAsset assetType={NativeAssetType.ICON}><Image source={{ uri: ad.icon.url }} style={list ? styles.listIcon : styles.icon} /></NativeAsset>
  ) : null;
  const headline = (
    <NativeAsset assetType={NativeAssetType.HEADLINE}>
      <Text maxFontSizeMultiplier={1.2} numberOfLines={2} style={[styles.headline, { color: t.text }]}>{ad.headline}</Text>
    </NativeAsset>
  );
  const body = ad.body ? (
    <NativeAsset assetType={NativeAssetType.BODY}>
      <Text maxFontSizeMultiplier={1.2} numberOfLines={list ? 1 : 2} style={[styles.body, { color: t.sub }]}>{ad.body}</Text>
    </NativeAsset>
  ) : null;
  const cta = ad.callToAction ? (
    <NativeAsset assetType={NativeAssetType.CALL_TO_ACTION}>
      <Text maxFontSizeMultiplier={1.2} numberOfLines={1} style={[styles.cta, list ? styles.listCta : styles.detailCta, { color: t.text, backgroundColor: t.soft }]}>{ad.callToAction}</Text>
    </NativeAsset>
  ) : null;

  // 광고 뷰 자체는 둥근 모서리를 그리지 못해 바깥 View 가 카드 모양을 맡는다
  return (
    <View style={box}>
      <NativeAdView nativeAd={ad}>
        {list ? (
          <View style={styles.listRow}>
            {picture ?? icon}
            <View style={styles.listText}>{label}{headline}{body}{cta}</View>
          </View>
        ) : (
          <View style={styles.detailCol}>
            {label}
            {picture}
            <View style={styles.detailRow}>
              {icon}
              <View style={styles.detailText}>{headline}{body}</View>
            </View>
            {cta}
          </View>
        )}
      </NativeAdView>
    </View>
  );
}

const styles = StyleSheet.create({
  // 동영상 광고까지 받으려면 이미지 칸이 120×120 이상이어야 한다(AdMob 규칙)
  card: { padding: 10, borderRadius: radius.card, justifyContent: 'center' },
  fill: { width: '100%', height: '100%', aspectRatio: undefined },
  listCard: { marginBottom: 14 },
  listMin: { minHeight: 140 },
  listRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  listMedia: { width: 120, height: 120, borderRadius: radius.tile, overflow: 'hidden' },
  listText: { flex: 1, gap: 4, alignItems: 'flex-start' },
  detailCard: { marginTop: 14 },
  detailMin: { minHeight: 310 },
  detailCol: { gap: 8 },
  detailMedia: { width: '100%', aspectRatio: 16 / 9, borderRadius: radius.tile, overflow: 'hidden' },
  detailRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 4 },
  detailText: { flex: 1, gap: 2 },
  listIcon: { width: 64, height: 64, borderRadius: radius.button, marginLeft: 6 },
  icon: { width: 40, height: 40, borderRadius: 10 },
  label: { alignSelf: 'flex-start', borderRadius: radius.pill, paddingHorizontal: 8, paddingVertical: 2 },
  labelText: { fontSize: font.tiny, fontWeight: '800' },
  headline: { fontSize: font.body, lineHeight: 19, fontWeight: '800', letterSpacing: tight.body },
  body: { fontSize: font.small, lineHeight: 18 },
  cta: { fontSize: font.small, fontWeight: '800', borderRadius: radius.pill, overflow: 'hidden', textAlign: 'center' },
  listCta: { alignSelf: 'flex-start', paddingHorizontal: 14, paddingVertical: 6 },
  detailCta: { alignSelf: 'stretch', paddingVertical: 11 },
});
