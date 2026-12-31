import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFocusEffect, useNavigation } from 'expo-router';
import { Animated, BackHandler, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Place } from '../../src/api/places';
import { ChannelBar } from '../../src/components/ChannelBar';
import { KakaoMap, type KakaoMapHandle } from '../../src/components/KakaoMap';
import { LocateButton } from '../../src/components/LocateButton';
import { DragSheet } from '../../src/components/DragSheet';
import { EmptyResults } from '../../src/components/EmptyResults';
import { PlaceCarousel, CAROUSEL_HEIGHT } from '../../src/components/PlaceCarousel';
import { PlaceDetail, PlaceHeader } from '../../src/components/PlaceDetail';
import { CarouselSkeleton, MapSkeleton } from '../../src/components/Skeleton';
import { TAB_BAR_HEIGHT } from '../../src/components/FloatingTabBar';
import { fitPoints, nearestPlaces } from '../../src/lib/carousel';
import { filterPlaces, relaxSuggestions, type PlaceFilter } from '../../src/lib/filter';
import { buildSuggestIndex, suggest, type Suggestion } from '../../src/lib/suggest';
import { DEFAULT_CENTER, distanceMeters, formatDistance, type LatLng } from '../../src/lib/geo';
import { programInfo } from '../../src/lib/programs';
import { onPinTap } from '../../src/lib/sheet';
import { placesToMarkers, type MapMessage } from '../../src/lib/kakaoMap';
import { useLocationStore } from '../../src/store/location';
import { useMapFocusStore } from '../../src/store/mapFocus';
import { usePlacesStore } from '../../src/store/places';
import { floating, GUTTER, radius, useTheme } from '../../src/theme';

const KAKAO_JS_KEY = (process.env.EXPO_PUBLIC_KAKAO_JS_KEY ?? '').trim();
/** 목록·검색에서 고른 가게를 보여 줄 확대 수준 (카카오 지도 level, 작을수록 가까이) */
const FOCUS_LEVEL = 3;
/** 내 위치 버튼의 확대 수준 — 처음 화면(fitTo, 가장 가까워도 3)보다 늘 더 가까이 */
const LOCATE_LEVEL = 2;

/**
 * 지도 탭: 위는 채널 바(검색 + 프로그램 알약), 아래는 가까운 가게 카드 넘기기.
 * - 카드를 넘기면 가운데 가게가 선택되고 지도가 그 가게로 옮겨 간다. 핀을 누르면 그 카드로 넘어간다.
 * - 카드를 누르거나 고른 핀을 한 번 더 누르면 가게 상세 시트가 올라온다(끌어내리면 닫힘).
 * - 카드는 기준점(내 위치, 카드 밖의 가게를 고르면 그 가게)에서 가까운 순.
 */
export default function MapScreen() {
  const t = useTheme();
  const map = useRef<KakaoMapHandle>(null);
  const { places, programs, status, load } = usePlacesStore();
  const { me, locate } = useLocationStore();
  const loadingPlaces = (status === 'idle' || status === 'loading') && !places.length;
  const [ready, setReady] = useState(false);
  const [mapError, setMapError] = useState(!KAKAO_JS_KEY);
  /** 다시 시도할 때마다 지도를 새로 띄운다 */
  const [mapTry, setMapTry] = useState(0);
  const readyRef = useRef(false);
  const [query, setQuery] = useState('');
  const [programId, setProgramId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  /** 상세 시트 높이: 0 닫힘(카드가 보임) · 1 절반 · 2 전체 */
  const [sheet, setSheet] = useState(0);
  const sheetY = useRef(new Animated.Value(0)).current;
  const [screenH, setScreenH] = useState(0);
  /** 카드 목록의 기준점. null 이면 내 위치(없으면 서울시청) */
  const [anchor, setAnchor] = useState<LatLng | null>(null);
  /** 위 채널 바 높이 — 지도를 맞출 때 그만큼 위 여백을 둔다 */
  const [topH, setTopH] = useState(120);

  const visible = useMemo(
    () => filterPlaces(places, { query, programId }),
    [places, query, programId],
  );
  // 채널 바의 짧은 이름·가게 수
  const info = useMemo(() => programInfo(places), [places]);
  // 검색 자동완성: 고른 채널 안의 가게에서 후보를 찾는다(색인은 검색창을 처음 누를 때 만들어 앱을 켤 때 멈추지 않게, 그 뒤로는 가게·채널이 바뀔 때만)
  const [searched, setSearched] = useState(false);
  const suggestIndex = useMemo(
    () => (searched ? buildSuggestIndex(programId ? places.filter((p) => p.programs.some((b) => b.id === programId)) : places) : null),
    [searched, places, programId],
  );
  const suggestions = useMemo(() => (suggestIndex ? suggest(suggestIndex, query) : []), [suggestIndex, query]);
  const center = anchor ?? me ?? DEFAULT_CENTER;
  const cards = useMemo(() => nearestPlaces(visible, center), [visible, center]);
  // 카드 밖의 가게를 고르면(핀·목록) 그 가게를 기준으로 카드를 다시 모은다 — 고른 가게가 첫 카드가 된다
  const select = useCallback((p: Place) => {
    setSelectedId(p.id);
    if (!cards.some((c) => c.id === p.id)) setAnchor({ lat: p.lat, lng: p.lng });
  }, [cards]);

  useEffect(() => {
    if (ready) map.current?.run('setPlaces', placesToMarkers(visible));
  }, [ready, visible]);
  useEffect(() => {
    if (ready && me) map.current?.run('setMe', me.lat, me.lng);
  }, [ready, me]);
  // 내 위치 + 가까운 가게 몇 곳이 채널 바와 카드에 가리지 않고 한 화면에 들어오게
  const fitAround = useCallback((c: LatLng) => {
    map.current?.run('fitTo', fitPoints(c, visible), topH + 16, CAROUSEL_HEIGHT + 24 + TAB_BAR_HEIGHT);
  }, [visible, topH]);
  // 처음 한 번: 지도·내 위치·가게가 모두 준비되면 맞춘다(목록에서 가게를 골라 들어왔으면 그쪽이 이긴다)
  const fitted = useRef(false);
  useEffect(() => {
    if (fitted.current || !ready || !me || !visible.length) return;
    fitted.current = true;
    fitAround(me);
  }, [ready, me, visible.length, fitAround]);
  // 목록에서 가게를 누르면: 필터에 가려지면 풀고, 그 가게를 선택하고, 가까이 확대한다.
  // (위의 내 위치 이동보다 뒤에 둬서, 둘이 같이 실행돼도 가게 쪽이 이긴다)
  const focusReq = useMapFocusStore((s) => s.request);
  const pickedSeq = useRef(0); // 고르기까지 한 요청
  const handledSeq = useRef(0); // 지도 이동까지 끝난 요청
  useEffect(() => {
    if (!focusReq || focusReq.seq === handledSeq.current) return;
    const p = places.find((x) => x.id === focusReq.id);
    if (!p) return;
    // 고르는 것은 요청마다 한 번만 — 지도가 늦거나 실패한 동안 다시 실행돼 그사이 한 검색·선택을 되돌리지 않게
    const first = pickedSeq.current !== focusReq.seq;
    if (first) {
      pickedSeq.current = focusReq.seq;
      if (!visible.some((x) => x.id === p.id)) {
        setQuery('');
        setProgramId(null);
      }
      select(p);
      setSheet(0);
    }
    if (!ready) return; // 지도가 준비되면 다시 실행돼 확대한다
    handledSeq.current = focusReq.seq;
    if (!first && selectedRef.current !== p.id) return; // 기다리는 사이 다른 가게를 골랐다
    fitted.current = true;
    map.current?.run('moveTo', p.lat, p.lng, FOCUS_LEVEL);
  }, [focusReq, places, visible, ready, select]);
  useEffect(() => {
    if (ready) map.current?.run('setSelected', selectedId);
  }, [ready, selectedId]);

  // 검색한 뒤 처음 누른 가게(핀·카드)는 가까이 확대해 보여 준다. 그다음부터는 사용자가 맞춘 배율 그대로
  const zoomNext = useRef(false);
  useEffect(() => { zoomNext.current = query.trim() !== ''; }, [query]);
  const zoomAfterSearch = useCallback((p: Place) => {
    if (!zoomNext.current || !ready) return false;
    zoomNext.current = false;
    fitted.current = true;
    map.current?.run('zoomTo', p.lat, p.lng, FOCUS_LEVEL);
    return true;
  }, [ready]);

  // 핀을 처음 누르면 선택(그 카드로 넘어감), 고른 핀을 한 번 더 누르면 시트가 올라와 가게 상세
  const selectedRef = useRef<number | null>(null);
  selectedRef.current = selectedId;
  const pinRef = useRef<(id: number) => void>(() => {});
  pinRef.current = (id) => {
    const p = visible.find((x) => x.id === id);
    if (!p) return;
    const next = onPinTap(selectedRef.current, id);
    select(p);
    zoomAfterSearch(p);
    // 이미 고른 핀을 다시 누르면 절반으로 연다. 시트가 열린 채 다른 핀을 누르면 열린 채 그 가게로
    if (next.expand) setSheet((v) => Math.max(v, 1));
  };
  const onMapMessage = useCallback((m: MapMessage) => {
    if (m.type === 'ready') {
      readyRef.current = true;
      setReady(true);
    }
    else if (m.type === 'select') pinRef.current(m.id);
    else if (m.type === 'mapClick') {
      setSelectedId(null);
      setSheet(0);
    }
    else {
      console.warn('지도 오류:', m.message); // 원인은 개발자용으로만 남긴다
      if (!readyRef.current) setMapError(true); // 지도가 뜬 뒤의 작은 오류는 화면을 막지 않는다
    }
  }, []);
  const retry = () => {
    if (mapError && KAKAO_JS_KEY) {
      setMapError(false);
      setMapTry((n) => n + 1);
    }
    if (status === 'error') load();
  };

  const onLocate = useCallback(async () => {
    const c = me ?? (await locate());
    setAnchor(null); // 카드도 내 위치 기준으로
    if (c && ready) {
      fitted.current = true;
      map.current?.run('zoomTo', c.lat, c.lng, LOCATE_LEVEL); // 내 주변 골목까지 가까이
    }
  }, [me, locate, ready]);

  // 자동완성에서 고르면: 가게는 검색어를 비우고 그 가게로 가서 상세를 절반으로, 지역·메뉴는 그 말로 검색
  const onPickSuggestion = useCallback((s: Suggestion) => {
    if (s.kind !== 'place') {
      setQuery(s.label);
      return;
    }
    const p = places.find((x) => x.id === s.placeId);
    if (!p) return;
    setQuery('');
    select(p);
    fitted.current = true;
    if (ready) map.current?.run('moveTo', p.lat, p.lng, FOCUS_LEVEL);
    setSheet(1);
  }, [places, select, ready]);

  // 카드를 넘기면: 그 가게를 고르고 지도를 옮긴다(확대 수준은 그대로)
  const onSwipe = useCallback((p: Place) => {
    setSelectedId(p.id);
    if (ready) map.current?.run('panTo', p.lat, p.lng);
  }, [ready]);
  // 카드를 누르면: 고르고 옮긴 뒤 상세 시트를 연다
  const onOpen = useCallback((p: Place) => {
    if (zoomAfterSearch(p)) setSelectedId(p.id);
    else onSwipe(p);
    setSheet(1);
  }, [onSwipe, zoomAfterSearch]);

  const selected = visible.find((p) => p.id === selectedId) ?? null;
  const dist = (p: { lat: number; lng: number }) => (me ? formatDistance(distanceMeters(me, p)) : null);
  const banner = mapError ? '지도를 불러오지 못했어요\n인터넷 연결을 확인해 주세요' : status === 'error' ? '맛집 정보를 불러오지 못했어요' : null;
  // 상세 시트가 멈추는 높이: 닫힘(카드가 보임) · 절반(지도와 함께 사진·길찾기까지) · 전체(위에 지도 조금 남김)
  // 가게 상세(시트 절반·전체)가 열린 동안은 하단 탭 바를 숨기고 시트가 그 자리까지 내려온다
  const barHidden = sheet > 0 && !!selected;
  const navigation = useNavigation();
  useEffect(() => {
    navigation.setOptions({ tabBarStyle: barHidden ? { display: 'none' } : undefined });
  }, [navigation, barHidden]);
  // 탭 바는 화면 위에 떠 있어서 시트·카드는 그 위 영역(areaH) 안에서 계산한다(탭 바를 숨기면 화면 끝까지)
  const bottomInset = barHidden ? 0 : TAB_BAR_HEIGHT;
  const areaH = Math.max(screenH - bottomInset, 0);
  // 절반이라도 이름·대표 이미지·버튼·길찾기(약 400)까지는 보이게. 작은 화면에서는 2/3 를 넘지 않는다
  const halfH = Math.round(Math.max(areaH * 0.52, Math.min(404, areaH * 0.66)));
  const fullH = Math.max(areaH - 48, halfH + 1);
  const stops = useMemo(() => [0, halfH, fullH], [halfH, fullH]);
  // 절반으로 열면: 고른 가게가 채널 바와 시트 사이(가리지 않는 곳) 가운데에 오게 지도를 옮긴다
  useEffect(() => {
    if (sheet !== 1 || !selected || !ready || !screenH) return;
    const visibleMid = topH + (areaH - halfH - topH) / 2;
    map.current?.run('focusAbove', selected.lat, selected.lng, Math.round(screenH / 2 - visibleMid));
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 가게·높이가 바뀔 때만(위치 갱신마다 다시 옮기지 않는다)
  }, [sheet, selected?.id, ready, halfH]);
  // 안드로이드 뒤로 가기: 시트가 열려 있으면 한 단계 내린다(지도 탭을 보고 있을 때만)
  useFocusEffect(useCallback(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (sheet === 0) return false;
      setSheet(sheet - 1);
      return true;
    });
    return () => sub.remove();
  }, [sheet]));
  // 전체로 펼칠수록 뒤 지도를 조금 작게·어둡게(절반까지는 그대로)
  const dim = sheetY.interpolate({ inputRange: [halfH, fullH], outputRange: [0, 0.4], extrapolate: 'clamp' });
  const mapScale = sheetY.interpolate({ inputRange: [halfH, fullH], outputRange: [1, 0.93], extrapolate: 'clamp' });
  // 검색·채널 결과가 비면 카드 자리에 '이 조건을 빼면 몇 곳' 버튼을 띄운다
  const empty = status === 'ready' && places.length > 0 && visible.length === 0;
  const programName = programId ? info.get(programId)?.shortName : undefined;
  const relax = useMemo(
    () => (empty ? relaxSuggestions(places, { query, programId }, programName) : []),
    [empty, places, query, programId, programName],
  );
  const applyRelax = useCallback((f: PlaceFilter) => {
    setQuery(f.query ?? '');
    setProgramId(f.programId ?? null);
  }, []);
  const emptyTitle = query.trim() ? `‘${query.trim()}’ 맞는 가게가 없어요` : `‘${programName ?? '이 채널'}’ 가게가 없어요`;
  const emptySub = query.trim() && programId ? `‘${programName ?? '채널'}’ 안에서 찾았어요` : undefined;

  return (
    <View style={[styles.root, { backgroundColor: t.bg }]} onLayout={(e) => setScreenH(e.nativeEvent.layout.height)}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.mapWrap, { transform: [{ scale: mapScale }] }]}>
        {!mapError ? <KakaoMap key={mapTry} ref={map} jsKey={KAKAO_JS_KEY} onMessage={onMapMessage} /> : null}
      </Animated.View>

      {!ready && !mapError ? <MapSkeleton /> : null}
      <View style={styles.top} onLayout={(e) => setTopH(Math.round(e.nativeEvent.layout.height))}>
        <ChannelBar
          query={query}
          onQuery={setQuery}
          onFocus={() => setSearched(true)}
          programs={programs}
          info={info}
          total={places.length}
          selected={programId}
          onSelect={setProgramId}
          loading={loadingPlaces}
          suggestions={suggestions}
          onPick={onPickSuggestion}
        />
        {banner ? (
          <View style={[styles.banner, floating(t), { backgroundColor: t.card }]}>
            <Text style={[styles.bannerText, { color: t.danger, flex: 1 }]}>{banner}</Text>
            <Pressable onPress={retry} hitSlop={14} accessibilityRole="button">
              <Text style={[styles.bannerText, { color: t.accent }]}>다시 시도</Text>
            </Pressable>
          </View>
        ) : null}
      </View>

      {/* 탭 바 위 영역: 카드·내 위치·상세 시트 */}
      <View style={[styles.area, { bottom: bottomInset }]} pointerEvents="box-none">
      {empty ? (
        <View style={styles.cards}>
          <EmptyResults floating title={emptyTitle} sub={emptySub} suggestions={relax} onApply={applyRelax} />
        </View>
      ) : (
        <LocateButton onPress={onLocate} bottom={(cards.length || loadingPlaces ? CAROUSEL_HEIGHT + 4 : 16)} />
      )}

      {cards.length ? (
        <View style={styles.cards}>
          <PlaceCarousel places={cards} selectedId={selectedId} distanceOf={dist} onSelect={onSwipe} onOpen={onOpen} />
        </View>
      ) : loadingPlaces && (ready || mapError) ? <View style={styles.cards} pointerEvents="none"><CarouselSkeleton /></View> : null}

      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: t.dim, opacity: dim }]} />

      {screenH > 0 && selected ? (
        <DragSheet
          stops={stops}
          index={sheet}
          onIndexChange={setSheet}
          value={sheetY}
          header={
            <View style={styles.sheetHeader}>
              <PlaceHeader place={selected} distance={dist(selected)} compact />
            </View>
          }
        >
          <PlaceDetail key={selected.id} place={selected} sheet active={sheet > 0} showAd={sheet === 2} />
        </DragSheet>
      ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, overflow: 'hidden' },
  mapWrap: { transformOrigin: 'top' },
  top: { position: 'absolute', top: 0, left: 0, right: 0, gap: 10 },
  // 닫힌 시트가 이 영역 아래(탭 바 자리)로 비쳐 보이지 않게 자른다
  area: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  cards: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  banner: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: radius.button, paddingHorizontal: 16, paddingVertical: 12, marginHorizontal: GUTTER },
  bannerText: { fontSize: 14, fontWeight: '600' },
  sheetHeader: { gap: 6, paddingBottom: 2 },
});
