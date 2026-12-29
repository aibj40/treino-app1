import { router } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { useEffect, useState, type ReactNode } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

import { Press } from '@/components/press';
import { Button, Card, Pill, Pt, Stepper, Tx } from '@/components/ui';
import { lastSets, nextLetter, setText, setsText, target, workoutItems, type Item } from '@/lib/plan';
import { playCue } from '@/lib/sound';
import { DEFAULT_ID, useStore } from '@/lib/store';
import { clamp, clock } from '@/lib/timer';
import { Radius, Size, roundedFont, useTheme } from '@/theme';

type Draft = { key: string; w: number; r: number };

export default function Workout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const { sessions, settings, activeWorkout: aw, setActiveWorkout, addSession } = useStore();
  const letter = aw?.letter ?? nextLetter(sessions);
  const items = workoutItems(letter).filter((i) => !i.slot.bonus || aw?.bonus);
  const [now, setNow] = useState(() => Date.now());
  const [draft, setDraft] = useState<Draft | null>(null);

  useKeepAwake(undefined, { suppressDeactivateWarnings: true });

  // Rest countdown: always from the clock, so it is right after the app was in the background.
  const resting = aw?.restUntil != null;
  useEffect(() => {
    if (!resting) return;
    const timer = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(timer);
  }, [resting]);

  const restLeft = aw?.restUntil != null ? (aw.restUntil - now) / 1000 : 0;
  const restOver = resting && restLeft <= 0;
  useEffect(() => {
    if (!restOver || !aw) return;
    playCue('work', { sound: settings.sound, haptics: settings.haptics });
    setActiveWorkout({ ...aw, restUntil: null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restOver]);

  const close = () => {
    if (!aw) return router.back();
    Alert.alert('Leave the workout?', 'You can keep it and resume later.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Keep for later', onPress: () => router.back() },
      {
        text: 'Discard',
        style: 'destructive',
        onPress: () => {
          setActiveWorkout(null);
          router.back();
        },
      },
    ]);
  };

  const header = (right: string) => (
    <View style={styles.header}>
      <Press
        accessibilityRole="button"
        accessibilityLabel="Close workout"
        onPress={close}
        style={({ pressed }) => [styles.close, { backgroundColor: t.card, opacity: pressed ? 0.6 : 1 }]}>
        <Tx style={{ fontSize: 20, lineHeight: 24, color: t.text }}>✕</Tx>
      </Press>
      <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>Workout {letter}</Tx>
      <Tx style={{ minWidth: 44, textAlign: 'right', fontSize: Size.body, fontWeight: '600', color: t.text2 }}>
        {right}
      </Tx>
    </View>
  );

  const frame = (right: string, body: ReactNode, footer?: ReactNode) => (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      {header(right)}
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: footer ? 24 : 140 }]}>{body}</ScrollView>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );

  // 1. Before starting: the list of the day and the warm-up.
  if (!aw) {
    const main = items.filter((i) => !i.slot.bonus);
    return frame(
      '',
      <>
        <View style={{ gap: 2 }}>
          <Tx accessibilityRole="header" style={{ fontSize: Size.title, fontWeight: '700', color: t.text }}>
            Workout {letter}
          </Tx>
          <Pt>Treino {letter}, corpo todo</Pt>
          <Tx style={{ fontSize: Size.body, color: t.text2, marginTop: 6 }}>{main.length} exercises · about 50 min</Tx>
        </View>
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {main.map((item, i) => (
            <View
              key={item.exercise.id}
              style={[
                styles.listRow,
                i < main.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.line },
              ]}>
              <View style={{ flexShrink: 1 }}>
                <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>{item.exercise.en}</Tx>
                <Pt>{item.exercise.pt}</Pt>
              </View>
              <Tx numberOfLines={1} style={{ flexShrink: 0, fontSize: Size.note, color: t.text2 }}>
                {target(item)}
              </Tx>
            </View>
          ))}
        </Card>
      </>,
      <>
        <Button
          label="Start workout"
          onPress={() =>
            setActiveWorkout({ letter, startedAt: Date.now(), index: 0, sets: [], bonus: false, restUntil: null })
          }
        />
        <Button
          kind="soft"
          label="Warm-up first · 5 min"
          onPress={() => router.push({ pathname: '/timer-run', params: { id: DEFAULT_ID } })}
        />
      </>,
    );
  }

  const move = (index: number) => setActiveWorkout({ ...aw, index, restUntil: null });

  // 3. After the last exercise: summary and finish.
  if (aw.index >= items.length) {
    const minutes = Math.max(1, Math.round((now - aw.startedAt) / 60000));
    const exercises = new Set(aw.sets.map((s) => s.ex)).size;
    const finish = () => {
      if (aw.sets.length > 0) {
        addSession({
          name: `Workout ${letter}`,
          seconds: Math.round((Date.now() - aw.startedAt) / 1000),
          hiit: false,
          workout: letter,
          sets: aw.sets,
        });
      }
      setActiveWorkout(null);
      router.back();
    };
    return frame(
      '',
      <>
        <View style={{ gap: 2 }}>
          <Tx accessibilityRole="header" style={{ fontSize: Size.title, fontWeight: '700', color: t.text }}>
            All sets done
          </Tx>
          <Pt>Todas as séries feitas</Pt>
        </View>
        <Card style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {[
            [String(exercises), 'exercises'],
            [String(aw.sets.length), 'sets'],
            [String(minutes), 'min'],
          ].map(([value, label]) => (
            <View key={label} style={{ alignItems: 'center', flex: 1 }}>
              <Tx style={{ fontSize: 36, fontWeight: '700', color: t.text, fontFamily: roundedFont }}>{value}</Tx>
              <Tx style={{ fontSize: Size.note, color: t.text2 }}>{label}</Tx>
            </View>
          ))}
        </Card>
      </>,
      <>
        <Button label="Finish workout" onPress={finish} />
        {!aw.bonus ? (
          <Button kind="soft" label="Add calf raises · bonus" onPress={() => setActiveWorkout({ ...aw, bonus: true })} />
        ) : null}
        <Button kind="text" label="Back to the last exercise" onPress={() => move(items.length - 1)} />
      </>,
    );
  }

  // 2. One exercise at a time.
  const item: Item = items[aw.index];
  const ex = item.exercise;
  const doneHere = aw.sets.filter((s) => s.ex === ex.id);
  const setNo = doneHere.length + 1;
  const extra = setNo > item.slot.sets;
  const key = `${ex.id}:${setNo}`;
  const before = lastSets(sessions, ex.id);
  const base = doneHere[doneHere.length - 1] ?? before[setNo - 1] ?? before[before.length - 1];
  const start: Draft = { key, w: base?.w ?? 10, r: base?.r ?? ex.min };
  const cur = draft && draft.key === key ? draft : start;
  const seconds = ex.unit === 'seconds';

  const bump = (field: 'w' | 'r', delta: number) =>
    setDraft((prev) => {
      const from = prev && prev.key === key ? prev : start;
      const max = field === 'w' ? 500 : seconds ? 300 : 60;
      const min = field === 'w' ? 0 : seconds ? 5 : 1;
      return { ...from, [field]: clamp(from[field] + delta, min, max) };
    });

  const done = () => {
    const at = Date.now();
    const lastOfExercise = setNo >= item.slot.sets;
    const lastOfAll = lastOfExercise && aw.index === items.length - 1;
    setNow(at);
    setActiveWorkout({
      ...aw,
      sets: [...aw.sets, { ex: ex.id, w: ex.load ? cur.w : 0, r: cur.r, at }],
      index: lastOfExercise ? aw.index + 1 : aw.index,
      restUntil: lastOfAll ? null : at + item.slot.rest * 1000,
    });
  };

  const undo = () => {
    const last = aw.sets.map((s) => s.ex).lastIndexOf(ex.id);
    if (last >= 0) setActiveWorkout({ ...aw, sets: aw.sets.filter((_, i) => i !== last), restUntil: null });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: t.bg }}>
      {header(`${aw.index + 1} of ${items.length}`)}
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: 150 }]}>
        <View style={{ flexDirection: 'row', gap: 4 }} accessibilityLabel={`Exercise ${aw.index + 1} of ${items.length}`}>
          {items.map((it, i) => (
            <View
              key={it.exercise.id}
              style={{
                flex: 1,
                height: 6,
                borderRadius: 3,
                backgroundColor: i < aw.index ? t.accent : i === aw.index ? '#7FB2DE' : t.line,
              }}
            />
          ))}
        </View>

        <View style={{ gap: 4, marginTop: 4 }}>
          <Pill>
            {item.slot.en} · {target(item)}
          </Pill>
          <Tx accessibilityRole="header" style={{ fontSize: Size.h2, fontWeight: '700', color: t.text, marginTop: 4 }}>
            {ex.en}
          </Tx>
          <Pt>{ex.pt}</Pt>
          {ex.note ? (
            <Tx style={{ fontSize: Size.note, color: t.text2 }}>
              {ex.note.en}
              {settings.portuguese ? ` · ${ex.note.pt}` : ''}
            </Tx>
          ) : null}
        </View>

        <Card style={{ gap: 2, paddingVertical: 14 }}>
          <Tx style={{ fontSize: Size.note, fontWeight: '600', color: t.text2 }}>
            {before.length > 0 ? 'Last time' : 'First time'}
          </Tx>
          <Tx style={{ fontSize: Size.big, fontWeight: '700', color: t.text, fontFamily: roundedFont }}>
            {before.length > 0 ? setsText(before, ex) : 'Start light'}
          </Tx>
          <Pt>{before.length > 0 ? 'Da última vez' : 'Primeira vez: comece leve e aprenda o movimento'}</Pt>
        </Card>

        <Card style={{ paddingTop: 6, gap: 0 }}>
          {doneHere.map((s, i) => (
            <View key={s.at} style={[styles.doneRow, { borderBottomColor: t.line }]}>
              <Tx style={{ fontSize: Size.body, color: t.text2 }}>Set {i + 1}</Tx>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>{setText(s, ex)}</Tx>
                {i === doneHere.length - 1 ? (
                  <Press accessibilityRole="button" accessibilityLabel="Undo this set" onPress={undo} hitSlop={10}>
                    <Tx style={{ fontSize: Size.note, fontWeight: '600', color: t.accentText }}>Undo</Tx>
                  </Press>
                ) : (
                  <Tx style={{ fontSize: Size.body, fontWeight: '700', color: t.ok }}>✓</Tx>
                )}
              </View>
            </View>
          ))}
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 12 }}>
            <Tx style={{ fontSize: Size.body, fontWeight: '700', color: t.text }}>
              {extra ? `Extra set ${setNo}` : `Set ${setNo} of ${item.slot.sets}`}
            </Tx>
            <Pt>{extra ? `Série extra ${setNo}` : `Série ${setNo} de ${item.slot.sets}`}</Pt>
          </View>
          {ex.load ? (
            <Stepper en="Weight" pt="Carga" value={`${cur.w} kg`} onMinus={() => bump('w', -1)} onPlus={() => bump('w', 1)} />
          ) : null}
          <Stepper
            en={seconds ? 'Time' : 'Reps'}
            pt={seconds ? 'Tempo' : 'Repetições'}
            value={seconds ? `${cur.r} s` : String(cur.r)}
            onMinus={() => bump('r', seconds ? -5 : -1)}
            onPlus={() => bump('r', seconds ? 5 : 1)}
            last
          />
          <View style={{ marginTop: 8 }}>
            <Button label="Done" onPress={done} />
          </View>
        </Card>

        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {aw.index > 0 ? <Button kind="text" label="Previous" onPress={() => move(aw.index - 1)} /> : <View />}
          <Button kind="text" label={doneHere.length > 0 ? 'Next exercise' : 'Skip exercise'} onPress={() => move(aw.index + 1)} />
        </View>
      </ScrollView>

      {resting && !restOver ? (
        <View style={[styles.rest, { backgroundColor: t.restSoft, bottom: insets.bottom + 12 }]}>
          <View>
            <Tx style={{ fontSize: Size.note, fontWeight: '600', color: t.ok }}>
              Rest{settings.portuguese ? ' · Descanso' : ''}
            </Tx>
            <Tx style={[styles.restTime, { color: t.restText, fontFamily: roundedFont }]}>{clock(Math.ceil(restLeft))}</Tx>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <Press
              accessibilityRole="button"
              onPress={() => setActiveWorkout({ ...aw, restUntil: (aw.restUntil ?? Date.now()) + 15000 })}
              style={({ pressed }) => [styles.restBtn, { backgroundColor: t.card, opacity: pressed ? 0.6 : 1 }]}>
              <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.restText }}>+15 s</Tx>
            </Press>
            <Press
              accessibilityRole="button"
              onPress={() => setActiveWorkout({ ...aw, restUntil: null })}
              style={({ pressed }) => [styles.restBtn, { backgroundColor: '#1E7A46', opacity: pressed ? 0.6 : 1 }]}>
              <Tx style={{ fontSize: Size.body, fontWeight: '600', color: '#FFFFFF' }}>Skip</Tx>
            </Press>
          </View>
        </View>
      ) : null}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 52,
    paddingHorizontal: 20,
  },
  close: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  content: { paddingHorizontal: 20, paddingTop: 8, gap: 12 },
  footer: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12, gap: 8 },
  listRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 60, paddingVertical: 8 },
  doneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 48,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  rest: {
    position: 'absolute',
    left: 16,
    right: 16,
    minHeight: 84,
    borderRadius: 28,
    paddingLeft: 22,
    paddingRight: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  restTime: { fontSize: 36, fontWeight: '700', fontVariant: ['tabular-nums'] },
  restBtn: { height: 48, paddingHorizontal: 16, borderRadius: Radius.card, alignItems: 'center', justifyContent: 'center' },
});
