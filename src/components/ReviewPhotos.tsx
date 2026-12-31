import { useState } from 'react';
import { FlatList, Image, Modal, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View, type ImageStyle, type StyleProp } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { API_URL } from '../api/client';
import type { ReviewPhoto } from '../api/reviews';
import { PHOTOS_MAX, type FormPhoto } from '../lib/reviewPhotos';
import { useSessionStore } from '../store/session';
import { cardShadow, font, radius, useTheme } from '../theme';
import { Icon } from './Icon';

const THUMB = 84;

/** 서버의 후기 사진. 로그인한 사람만 받을 수 있어 토큰을 함께 보낸다 */
function RemotePhoto({ path, style, contain = false }: { path: string; style: StyleProp<ImageStyle>; contain?: boolean }) {
  const token = useSessionStore((s) => s.token);
  return <Image source={{ uri: `${API_URL}${path}`, headers: { authorization: `Bearer ${token ?? ''}` } }} resizeMode={contain ? 'contain' : 'cover'} style={style} />;
}

/** 후기 글 아래의 작은 사진들. 누르면 크게 넘겨 본다 */
export function ReviewPhotos({ photos }: { photos: ReviewPhoto[] }) {
  const t = useTheme();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {photos.map((p, i) => (
          <Pressable key={p.key} onPress={() => setOpen(i)} accessibilityRole="imagebutton" accessibilityLabel={`후기 사진 ${photos.length}장 중 ${i + 1}번째, 크게 보기`}>
            <RemotePhoto path={p.thumbUrl} style={[styles.thumb, { backgroundColor: t.soft }]} />
          </Pressable>
        ))}
      </ScrollView>
      {open === null ? null : <Viewer photos={photos} start={open} onClose={() => setOpen(null)} />}
    </>
  );
}

function Viewer({ photos, start, onClose }: { photos: ReviewPhoto[]; start: number; onClose: () => void }) {
  const t = useTheme();
  const { width, height } = useWindowDimensions();
  const { top } = useSafeAreaInsets();
  const [at, setAt] = useState(start);
  return (
    <Modal visible transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent navigationBarTranslucent>
      <View accessibilityViewIsModal style={{ flex: 1, backgroundColor: t.dim }}>
        <FlatList
          data={photos}
          horizontal
          pagingEnabled
          keyExtractor={(p) => p.key}
          showsHorizontalScrollIndicator={false}
          initialScrollIndex={start}
          getItemLayout={(_d, i) => ({ length: width, offset: width * i, index: i })}
          onMomentumScrollEnd={(e) => setAt(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => <RemotePhoto path={item.url} contain style={{ width, height }} />}
        />
        <View style={[styles.bar, { top: top + 10 }]}>
          <Text accessibilityLiveRegion="polite" style={[styles.at, { color: t.onCover }]}>{at + 1} / {photos.length}</Text>
          <Pressable onPress={onClose} accessibilityRole="button" accessibilityLabel="닫기" style={styles.close}><Icon name="close" size={30} color={t.onCover} /></Pressable>
        </View>
      </View>
    </Modal>
  );
}

/** 쓰기 화면의 사진 자리: 사진 더하기 칸 + 고른 사진(빼기 버튼) */
export function PhotoPicker({ photos, disabled, onAdd, onRemove }: { photos: FormPhoto[]; disabled: boolean; onAdd: () => void; onRemove: (id: string) => void }) {
  const t = useTheme();
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.pickRow}>
      {photos.length < PHOTOS_MAX ? (
        <Pressable onPress={onAdd} disabled={disabled} accessibilityRole="button" accessibilityLabel={`사진 추가, ${PHOTOS_MAX}장 중 ${photos.length}장 골랐어요`}
          style={[styles.thumb, styles.add, cardShadow(t, 3), { backgroundColor: t.card }]}>
          <Icon name="camera" size={28} />
          <Text style={[styles.addText, { color: t.sub }]}>{photos.length} / {PHOTOS_MAX}</Text>
        </Pressable>
      ) : null}
      {photos.map((p, i) => (
        <View key={p.id}>
          {p.uri ? <Image source={{ uri: p.uri }} style={[styles.thumb, { backgroundColor: t.soft }]} accessible accessibilityLabel={`고른 사진 ${i + 1}`} />
            : p.saved ? <RemotePhoto path={p.saved.thumbUrl} style={[styles.thumb, { backgroundColor: t.soft }]} /> : null}
          <Pressable onPress={() => onRemove(p.id)} disabled={disabled} hitSlop={6} accessibilityRole="button" accessibilityLabel={`사진 ${i + 1} 빼기`} style={[styles.remove, { backgroundColor: t.card }]}>
            <Icon name="close" size={24} />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8 },
  // 빼기 버튼과 그림자가 잘리지 않게
  pickRow: { gap: 12, paddingTop: 8, paddingRight: 8, paddingBottom: 4 },
  thumb: { width: THUMB, height: THUMB, borderRadius: radius.button },
  add: { alignItems: 'center', justifyContent: 'center', gap: 4 },
  addText: { fontSize: font.small, fontWeight: '700' },
  remove: { position: 'absolute', top: -8, right: -8, borderRadius: 14, padding: 2 },
  bar: { position: 'absolute', left: 16, right: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  at: { fontSize: font.body, fontWeight: '700' },
  close: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
});
