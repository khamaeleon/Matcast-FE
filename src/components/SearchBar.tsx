import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { font, radius, useTheme } from '../theme';

type Props = { value: string; onChange: (v: string) => void; elevated?: boolean };

export function SearchBar({ value, onChange, elevated = false }: Props) {
  const t = useTheme();
  return (
    <View style={[styles.box, { backgroundColor: elevated ? t.card : t.soft }, elevated && styles.elevated]}>
      <Ionicons name="search" size={20} color={t.sub} />
      <TextInput
        value={value}
        onChangeText={onChange}
        placeholder="가게, 지역, 메뉴 검색"
        placeholderTextColor={t.sub}
        accessibilityLabel="가게·지역·메뉴 검색"
        returnKeyType="search"
        style={[styles.input, { color: t.text }]}
      />
      {value ? (
        <Pressable onPress={() => onChange('')} hitSlop={10} accessibilityLabel="검색어 지우기">
          <Ionicons name="close-circle" size={18} color={t.sub} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: { height: 50, borderRadius: radius.button, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  elevated: { elevation: 6, shadowColor: '#000', shadowOpacity: 0.12, shadowRadius: 10, shadowOffset: { width: 0, height: 3 } },
  input: { flex: 1, fontSize: font.body, paddingVertical: 0 },
});
