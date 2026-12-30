import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { EmptyBowl } from '../../src/components/EmptyBowl';
import { Icon } from '../../src/components/Icon';
import { ScreenSkeleton } from '../../src/components/Skeleton';
import { PlaceDetail } from '../../src/components/PlaceDetail';
import { usePlacesStore } from '../../src/store/places';
import { floating, GUTTER, useTheme } from '../../src/theme';

/** 가게 상세 화면 (내용은 PlaceDetail — 지도 탭의 끌어올리는 시트와 같다). 뒤로 버튼은 대표 이미지 위에 떠 있다 */
export default function PlaceScreen() {
  const t = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { places, status, load } = usePlacesStore();
  const place = places.find((p) => String(p.id) === id);
  const back = () => (router.canGoBack() ? router.back() : router.replace('/'));

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {place ? (
        <ScrollView contentContainerStyle={styles.content}><PlaceDetail key={place.id} place={place} /></ScrollView>
      ) : status === 'idle' || status === 'loading' ? <ScreenSkeleton variant="detail" /> : (
        <View style={styles.missing}>
          {status === 'error'
            ? <EmptyBowl title="가게 정보를 불러오지 못했어요" sub="인터넷 연결을 확인하고 다시 시도해 주세요" action={{ label: '다시 시도', onPress: load }} />
            : <EmptyBowl title="가게를 찾을 수 없어요" sub="문을 닫았거나 목록에서 빠진 가게일 수 있어요" />}
        </View>
      )}
      <Pressable onPress={back} hitSlop={6} style={[styles.back, floating(t, 3), { backgroundColor: t.card }]} accessibilityRole="button" accessibilityLabel="뒤로">
        <Icon name="back" size={24} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  content: { paddingBottom: 32 },
  back: { position: 'absolute', top: 12, left: GUTTER, width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  missing: { flex: 1, justifyContent: 'center' },
});
