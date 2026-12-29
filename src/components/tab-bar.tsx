import { SymbolView, type SFSymbol } from 'expo-symbols';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Press } from '@/components/press';
import { Tx } from '@/components/ui';
import { Size, useTheme } from '@/theme';

export type TabKey = 'today' | 'timer' | 'history' | 'settings';

const TABS: { key: TabKey; label: string; sf: SFSymbol }[] = [
  { key: 'today', label: 'Today', sf: 'calendar' },
  { key: 'timer', label: 'Timer', sf: 'timer' },
  { key: 'history', label: 'History', sf: 'chart.bar.fill' },
  { key: 'settings', label: 'Settings', sf: 'gearshape.fill' },
];

/**
 * The app's own tab bar, drawn with plain views.
 *
 * The system tab bar (`expo-router/native-tabs`) is not used: nested in the root
 * Stack, its screens showed up on the iPhone but received no touches at all in
 * TestFlight builds. See BRIEF.md, section 14.
 */
export function TabBar({ value, onChange }: { value: TabKey; onChange: (tab: TabKey) => void }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      accessibilityRole="tablist"
      style={[
        styles.bar,
        { backgroundColor: t.card, borderTopColor: t.line, paddingBottom: Math.max(insets.bottom - 6, 8) },
      ]}>
      {TABS.map((tab) => {
        const selected = tab.key === value;
        const color = selected ? t.accentText : t.text2;
        return (
          <Press
            key={tab.key}
            accessibilityRole="tab"
            accessibilityLabel={tab.label}
            aria-selected={selected}
            onPress={() => onChange(tab.key)}
            style={({ pressed }) => [styles.item, { opacity: pressed ? 0.6 : 1 }]}>
            <SymbolView
              name={tab.sf}
              size={26}
              tintColor={color}
              weight={selected ? 'semibold' : 'regular'}
              fallback={<View style={[styles.fallback, { backgroundColor: color }]} />}
            />
            <Tx
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
              style={{ fontSize: Size.note, fontWeight: selected ? '700' : '500', color }}>
              {tab.label}
            </Tx>
          </Press>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', borderTopWidth: StyleSheet.hairlineWidth, paddingTop: 8, paddingHorizontal: 4 },
  item: { flex: 1, minHeight: 56, alignItems: 'center', justifyContent: 'center', gap: 3 },
  fallback: { width: 22, height: 22, borderRadius: 7, marginVertical: 2 },
});
