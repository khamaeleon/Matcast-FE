import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { cardShadow, radius, tight, useTheme } from '../theme';
import { Icon } from './Icon';

type Props = { value: string; onChange: (v: string) => void; placeholder?: string; bare?: boolean };

/** 검색 입력. bare = 다른 카드 안에 넣을 때(테두리 없이) */
export function SearchBar({ value, onChange, placeholder = '가게, 지역, 메뉴 검색', bare = false }: Props) {
  const t = useTheme();
  return (
    <View style={[styles.box, bare ? styles.bare : [cardShadow(t, 4), { backgroundColor: t.card }]]}>
      <Icon name="search" size={22} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={t.sub}
        accessibilityLabel="가게·지역·메뉴 검색"
        returnKeyType="search"
        style={[styles.input, { color: t.text }]}
      />
      {value ? (
        <Pressable onPress={() => onChange('')} hitSlop={10} accessibilityLabel="검색어 지우기">
          <Icon name="close" size={20} color={t.sub} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 52, borderRadius: radius.tile, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 12 },
  bare: { borderRadius: 0, paddingHorizontal: 18 },
  input: { flex: 1, fontSize: 16, fontWeight: '700', letterSpacing: tight.body, paddingVertical: 0 },
});
