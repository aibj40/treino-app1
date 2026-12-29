import Constants from 'expo-constants';
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from 'react';
import {
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
  type StyleProp,
  type TextProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Press } from '@/components/press';
import { useStore } from '@/lib/store';
import { subscribeTouches, touchCounts } from '@/lib/touch-check';
import { Radius, Size, roundedFont, useTheme } from '@/theme';

/** Text that follows the system font size, with a ceiling so layouts hold. */
export function Tx(props: TextProps) {
  return <Text maxFontSizeMultiplier={1.3} {...props} />;
}

/** The small Portuguese line under English text. Hidden when the setting is off. */
export function Pt({ children, color }: { children: ReactNode; color?: string }) {
  const t = useTheme();
  const { settings } = useStore();
  if (!settings.portuguese) return null;
  return <Tx style={{ fontSize: Size.note, color: color ?? t.text2 }}>{children}</Tx>;
}

/** One of the four main sections: scrolls, and starts below the status bar. */
export function Screen({ children }: { children: ReactNode }) {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: t.bg }}
      contentContainerStyle={[styles.screen, { paddingTop: insets.top + 12 }]}
      contentInsetAdjustmentBehavior="never">
      {children}
    </ScrollView>
  );
}

/**
 * Temporary diagnostic line: the installed version and what happened to the
 * touches on the main screen. Remove once the app is validated on the iPhone.
 */
export function BuildCheck() {
  const t = useTheme();
  const n = useSyncExternalStore(subscribeTouches, touchCounts, touchCounts);
  return (
    <Tx style={{ fontSize: Size.note, color: t.text2, textAlign: 'center', marginTop: 8 }}>
      Version {Constants.expoConfig?.version ?? '?'} · Touches: {n.start}{'\n'}
      End {n.end} · Cancel {n.cancel} · Press {n.standard} · Net {n.net}
    </Tx>
  );
}

export function Title({ en, pt, eyebrow }: { en: string; pt: string; eyebrow?: string }) {
  const t = useTheme();
  return (
    <View style={{ gap: 2, marginBottom: 4 }}>
      {eyebrow ? (
        <Tx style={{ fontSize: Size.note, fontWeight: '600', letterSpacing: 0.6, color: t.text2 }}>{eyebrow}</Tx>
      ) : null}
      <Tx accessibilityRole="header" style={{ fontSize: Size.title, fontWeight: '700', color: t.text }}>
        {en}
      </Tx>
      <Pt>{pt}</Pt>
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const t = useTheme();
  return <View style={[styles.card, { backgroundColor: t.card }, style]}>{children}</View>;
}

/** Two-line label: English in body size, Portuguese small underneath. */
export function Label({ en, pt }: { en: string; pt: string }) {
  const t = useTheme();
  return (
    <View style={{ flexShrink: 1 }}>
      <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>{en}</Tx>
      <Pt>{pt}</Pt>
    </View>
  );
}

export function Pill({ children }: { children: ReactNode }) {
  const t = useTheme();
  return (
    <View style={[styles.pill, { backgroundColor: t.accentSoft }]}>
      <Tx style={{ fontSize: Size.note, fontWeight: '600', color: t.accentText }}>{children}</Tx>
    </View>
  );
}

/** `pt` is the small Portuguese line under the label. */
type ButtonProps = { label: string; pt?: string; onPress: () => void; kind?: 'primary' | 'soft' | 'text' | 'danger' };

export function Button({ label, pt, onPress, kind = 'primary' }: ButtonProps) {
  const t = useTheme();
  const bg = kind === 'primary' ? t.accent : kind === 'soft' ? t.accentSoft : 'transparent';
  const { settings } = useStore();
  const small = pt && settings.portuguese ? pt : null;
  const fg = kind === 'primary' ? t.onAccent : kind === 'danger' ? t.danger : t.accentText;
  return (
    <Press
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, minHeight: small ? 64 : kind === 'primary' ? 56 : 52, opacity: pressed ? 0.7 : 1 },
      ]}>
      <Tx style={{ fontSize: Size.body, fontWeight: '600', color: fg }}>{label}</Tx>
      {small ? <Tx style={{ fontSize: Size.note, color: fg, opacity: 0.85 }}>{small}</Tx> : null}
    </Press>
  );
}

type StepperProps = {
  en: string;
  pt: string;
  value: string;
  onMinus: () => void;
  onPlus: () => void;
  last?: boolean;
};

/** Hold-to-repeat stops by itself after this many steps (about 5 seconds). */
const MAX_REPEATS = 60;

function HoldButton({ sign, label, onStep }: { sign: string; label: string; onStep: () => void }) {
  const t = useTheme();
  const repeat = useRef<ReturnType<typeof setInterval> | null>(null);
  const stop = () => {
    if (repeat.current) clearInterval(repeat.current);
    repeat.current = null;
  };
  useEffect(() => stop, []);
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onStep}
      delayLongPress={350}
      onLongPress={() => {
        stop();
        // Counting must never run away: besides stopping when the finger lifts,
        // it gives up by itself after a few seconds.
        let left = MAX_REPEATS;
        repeat.current = setInterval(() => {
          left -= 1;
          if (left < 0) return stop();
          onStep();
        }, 90);
      }}
      onPressOut={stop}
      onTouchEnd={stop}
      onTouchCancel={stop}
      style={({ pressed }) => [styles.step, { backgroundColor: t.accentSoft, opacity: pressed ? 0.6 : 1 }]}>
      <Tx style={{ fontSize: 26, lineHeight: 30, color: t.accentText }}>{sign}</Tx>
    </Press>
  );
}

/**
 * A labelled value with big minus and plus buttons. No keyboard needed: hold a
 * button to keep counting. `onMinus` and `onPlus` must use functional state updates.
 */
export function Stepper({ en, pt, value, onMinus, onPlus, last }: StepperProps) {
  const t = useTheme();
  return (
    <View style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.line }]}>
      <Label en={en} pt={pt} />
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <HoldButton sign="−" label={`Less: ${en}`} onStep={onMinus} />
        <Tx style={[styles.stepValue, { color: t.text, fontFamily: roundedFont }]}>{value}</Tx>
        <HoldButton sign="+" label={`More: ${en}`} onStep={onPlus} />
      </View>
    </View>
  );
}

type ToggleProps = { en: string; pt: string; value: boolean; onChange: (v: boolean) => void; last?: boolean };

export function Toggle({ en, pt, value, onChange, last }: ToggleProps) {
  const t = useTheme();
  return (
    <View style={[styles.row, !last && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.line }]}>
      <Label en={en} pt={pt} />
      <Switch accessibilityLabel={en} value={value} onValueChange={onChange} trackColor={{ true: t.accent }} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 20, paddingBottom: 32, gap: 12 },
  card: { borderRadius: Radius.card, padding: 20, gap: 14 },
  pill: { alignSelf: 'flex-start', borderRadius: 999, paddingVertical: 4, paddingHorizontal: 12 },
  button: { borderRadius: Radius.button, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16 },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 10,
    minHeight: 64,
  },
  step: { width: 44, height: 44, borderRadius: Radius.step, alignItems: 'center', justifyContent: 'center' },
  stepValue: { minWidth: 68, textAlign: 'center', fontSize: Size.big, fontWeight: '700', fontVariant: ['tabular-nums'] },
});
