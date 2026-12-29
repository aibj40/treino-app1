import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Press } from '@/components/press';
import { Button, Card, Label, Pt, Stepper, Toggle, Tx } from '@/components/ui';
import { DEFAULT_ID, DEFAULT_PRESET, newId, useStore } from '@/lib/store';
import { LIMITS, clamp, clock, short, totalSeconds, type Preset } from '@/lib/timer';
import { Radius, Size, roundedFont, useTheme } from '@/theme';

type NumberField = keyof typeof LIMITS;

export default function TimerEdit() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { presets, savePreset, deletePreset } = useStore();
  const existing = presets.find((p) => p.id === id);

  const [draft, setDraft] = useState<Preset>(
    () => existing ?? { ...DEFAULT_PRESET, id: newId(), name: 'My timer' },
  );
  const isDefault = draft.id === DEFAULT_ID;

  const bump = (field: NumberField, sign: 1 | -1) =>
    setDraft((d) => {
      const { min, max, step } = LIMITS[field];
      return { ...d, [field]: clamp(d[field] + sign * step, min, max) };
    });

  const save = () => {
    savePreset({ ...draft, name: draft.name.trim() || 'My timer' });
    router.back();
  };

  const remove = () =>
    Alert.alert('Delete this timer?', draft.name, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          deletePreset(draft.id);
          router.back();
        },
      },
    ]);

  const headerButton = (label: string, onPress: () => void, side: 'left' | 'right') => (
    <Press
      accessibilityRole="button"
      onPress={onPress}
      hitSlop={8}
      style={({ pressed }) => [
        styles.headerButton,
        { alignItems: side === 'left' ? 'flex-start' : 'flex-end', opacity: pressed ? 0.6 : 1 },
      ]}>
      <Tx style={{ fontSize: Size.body, fontWeight: side === 'right' ? '700' : '400', color: t.accentText }}>
        {label}
      </Tx>
    </Press>
  );

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }}>
      {/* Drawn here, not in the native header: buttons inside native headers have a history of missed taps. */}
      <View style={[styles.header, { borderBottomColor: t.line }]}>
        {headerButton('Cancel', () => router.back(), 'left')}
        <Tx accessibilityRole="header" numberOfLines={1} style={{ fontSize: Size.body, fontWeight: '700', color: t.text }}>
          {existing ? 'Edit timer' : 'New timer'}
        </Tx>
        {headerButton('Save', save, 'right')}
      </View>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 32 }]}
        contentInsetAdjustmentBehavior="never"
        keyboardShouldPersistTaps="handled">
        <View style={{ gap: 6 }}>
          <View style={{ flexDirection: 'row', gap: 6, paddingLeft: 4 }}>
            <Tx style={{ fontSize: Size.note, fontWeight: '600', color: t.text2 }}>Name</Tx>
            <Pt>Nome</Pt>
          </View>
          <TextInput
            accessibilityLabel="Name"
            value={draft.name}
            onChangeText={(name) => setDraft((d) => ({ ...d, name }))}
            maxLength={30}
            returnKeyType="done"
            style={[styles.input, { backgroundColor: t.card, borderColor: t.line, color: t.text }]}
          />
        </View>

        <Card style={{ paddingVertical: 4, gap: 0 }}>
          <Stepper en="Get ready" pt="Preparação" value={short(draft.prep)} onMinus={() => bump('prep', -1)} onPlus={() => bump('prep', 1)} />
          <Stepper en="Rounds" pt="Séries" value={String(draft.rounds)} onMinus={() => bump('rounds', -1)} onPlus={() => bump('rounds', 1)} />
          <Stepper en="Exercise" pt="Exercício" value={short(draft.work)} onMinus={() => bump('work', -1)} onPlus={() => bump('work', 1)} />
          <Stepper en="Rest" pt="Descanso" value={short(draft.rest)} onMinus={() => bump('rest', -1)} onPlus={() => bump('rest', 1)} last />
        </Card>

        <Card style={styles.total}>
          <Label en="Total time" pt="Tempo total" />
          <Tx style={{ fontSize: 36, fontWeight: '700', color: t.accentText, fontVariant: ['tabular-nums'], fontFamily: roundedFont }}>
            {clock(totalSeconds(draft))}
          </Tx>
        </Card>

        <Card style={{ paddingVertical: 4, gap: 0 }}>
          <Toggle
            en="Skip last rest"
            pt="Sem descanso depois da última série"
            value={draft.skipLastRest}
            onChange={(skipLastRest) => setDraft((d) => ({ ...d, skipLastRest }))}
          />
          <Toggle
            en="Counts as HIIT"
            pt="Entra no histórico como HIIT"
            value={draft.hiit}
            onChange={(hiit) => setDraft((d) => ({ ...d, hiit }))}
            last
          />
        </Card>

        {isDefault ? (
          <Button
            kind="text"
            label="Restore default"
            onPress={() => setDraft({ ...DEFAULT_PRESET })}
          />
        ) : existing ? (
          <Button kind="danger" label="Delete timer" onPress={remove} />
        ) : null}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  headerButton: { minWidth: 76, minHeight: 48, justifyContent: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 16, gap: 14 },
  input: {
    height: 52,
    borderRadius: Radius.button,
    borderWidth: StyleSheet.hairlineWidth,
    paddingHorizontal: 16,
    fontSize: Size.body,
    fontWeight: '600',
  },
  total: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 12 },
});
