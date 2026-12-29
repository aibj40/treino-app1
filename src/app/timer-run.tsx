import { router, useLocalSearchParams } from 'expo-router';
import { useKeepAwake } from 'expo-keep-awake';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Press } from '@/components/press';
import { Pt, Tx } from '@/components/ui';
import { playCue } from '@/lib/sound';
import { useStore } from '@/lib/store';
import { buildSegments, clock, locate, short, totalSeconds, type SegmentKind } from '@/lib/timer';
import { PhaseColor, Radius, Size, roundedFont } from '@/theme';

const PHASE: Record<SegmentKind, { en: string; pt: string; next: string }> = {
  ready: { en: 'GET READY', pt: 'Preparar', next: 'Get ready' },
  work: { en: 'EXERCISE', pt: 'Exercício', next: 'Go' },
  rest: { en: 'REST', pt: 'Descanso', next: 'Rest' },
};

const SOFT = 'rgba(255,255,255,0.16)';
const FAINT = 'rgba(255,255,255,0.3)';
const MUTED = '#D6E6F5';

export default function TimerRun() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { presets, settings, addSession } = useStore();
  const preset = presets.find((p) => p.id === id) ?? presets[0];
  const segments = buildSegments(preset);
  const total = totalSeconds(preset);

  // The position always comes from the clock, so it stays right after the app was in the background.
  const [run, setRun] = useState<{ base: number; startedAt: number | null }>(() => ({
    base: 0,
    startedAt: Date.now(),
  }));
  const [now, setNow] = useState(() => Date.now());
  const lastCue = useRef<string | null>(null);

  useKeepAwake(undefined, { suppressDeactivateWarnings: true });

  const running = run.startedAt !== null;
  const elapsed = run.base + (run.startedAt !== null ? Math.max(0, now - run.startedAt) / 1000 : 0);
  const pos = locate(segments, elapsed);

  useEffect(() => {
    if (!running || pos.done) return;
    const timer = setInterval(() => setNow(Date.now()), 200);
    return () => clearInterval(timer);
  }, [running, pos.done]);

  // One beep (and one vibration) at each change of phase, two beeps at the end.
  const cueKey = pos.done ? 'done' : String(pos.index);
  const segmentKind = pos.segment?.kind;
  useEffect(() => {
    if (lastCue.current === cueKey) return;
    if (!running && cueKey !== 'done') return;
    lastCue.current = cueKey;
    const opts = { sound: settings.sound, haptics: settings.haptics };
    if (cueKey === 'done') {
      playCue('done', opts);
      addSession({ name: preset.name, seconds: total, hiit: preset.hiit });
    } else if (segmentKind) {
      playCue(segmentKind, opts);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cueKey, running]);

  const start = () => {
    setNow(Date.now());
    setRun((r) => ({ base: r.base, startedAt: Date.now() }));
  };
  const pause = () => setRun({ base: elapsed, startedAt: null });
  const reset = () => {
    lastCue.current = null;
    setRun({ base: 0, startedAt: null });
  };
  const again = () => {
    lastCue.current = null;
    setNow(Date.now());
    setRun({ base: 0, startedAt: Date.now() });
  };
  const skip = () => {
    setNow(Date.now());
    setRun({ base: pos.next ? pos.next.start : total, startedAt: running ? Date.now() : null });
  };

  const bg = pos.done || !pos.segment ? PhaseColor.done : PhaseColor[pos.segment.kind];
  const round = Math.max(1, pos.segment?.round ?? preset.rounds);
  const showPills = preset.rounds <= 10;

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: bg }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Press
          accessibilityRole="button"
          accessibilityLabel="Close timer"
          onPress={() => router.back()}
          style={({ pressed }) => [styles.close, { opacity: pressed ? 0.6 : 1 }]}>
          <Tx style={{ fontSize: 22, lineHeight: 26, color: '#FFFFFF' }}>✕</Tx>
        </Press>
        <Tx numberOfLines={1} style={styles.headerTitle}>
          {preset.name}
        </Tx>
        <View style={{ width: 44 }} />
      </View>

      {pos.done || !pos.segment ? (
        <View style={styles.middle}>
          <Tx style={styles.phase}>DONE</Tx>
          <Pt color={MUTED}>Concluído</Pt>
          <Tx style={[styles.digits, { fontSize: 110 }]}>{clock(total)}</Tx>
          <Tx style={styles.round}>
            {preset.rounds} {preset.rounds === 1 ? 'round' : 'rounds'} finished
          </Tx>
          <Pt color={MUTED}>Salvo no histórico</Pt>
        </View>
      ) : (
        <View style={styles.middle}>
          <Tx style={styles.phase}>{PHASE[pos.segment.kind].en}</Tx>
          <Pt color={MUTED}>{PHASE[pos.segment.kind].pt}</Pt>
          <Tx adjustsFontSizeToFit numberOfLines={1} maxFontSizeMultiplier={1} style={styles.digits}>
            {clock(Math.ceil(pos.remaining))}
          </Tx>

          {showPills ? (
            <View style={styles.pills} accessibilityLabel={`Round ${round} of ${preset.rounds}`}>
              {Array.from({ length: preset.rounds }, (_, i) => {
                const n = i + 1;
                const fill = n < round ? 1 : n === round && pos.segment?.kind === 'work' ? pos.progress : n === round && pos.segment?.kind === 'rest' ? 1 : 0;
                return (
                  <View key={n} style={styles.pill}>
                    <View style={{ width: `${Math.round(fill * 100)}%`, height: '100%', backgroundColor: '#FFFFFF' }} />
                  </View>
                );
              })}
            </View>
          ) : (
            <View style={[styles.pill, { alignSelf: 'stretch', flex: 0, marginTop: 24 }]}>
              <View style={{ width: `${Math.round((elapsed / total) * 100)}%`, height: '100%', backgroundColor: '#FFFFFF' }} />
            </View>
          )}

          <Tx style={styles.round}>
            Round {round} of {preset.rounds}
          </Tx>
          <Pt color={MUTED}>
            Série {round} de {preset.rounds}
          </Pt>

          <View style={styles.info}>
            <View style={styles.infoBox}>
              <Tx style={styles.infoLabel}>Next</Tx>
              <Tx numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.7} style={styles.infoValue}>
                {pos.next ? `${PHASE[pos.next.kind].next} ${short(pos.next.seconds)}` : 'Finish'}
              </Tx>
            </View>
            <View style={styles.infoBox}>
              <Tx style={styles.infoLabel}>Time left</Tx>
              <Tx style={[styles.infoValue, { fontVariant: ['tabular-nums'] }]}>{clock(Math.ceil(total - elapsed))}</Tx>
            </View>
          </View>
        </View>
      )}

      {pos.done || !pos.segment ? (
        <View style={styles.controls}>
          <BigButton label="Again" color={bg} onPress={again} />
          <SoftButton label="Close" onPress={() => router.back()} />
        </View>
      ) : (
        <View style={styles.controls}>
          <BigButton
            label={running ? 'Pause' : elapsed > 0 ? 'Resume' : 'Start'}
            color={bg}
            onPress={running ? pause : start}
          />
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <SoftButton label="Skip" onPress={skip} />
            <SoftButton label="Reset" onPress={reset} />
          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

function BigButton({ label, color, onPress }: { label: string; color: string; onPress: () => void }) {
  return (
    <Press
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.big, { opacity: pressed ? 0.8 : 1 }]}>
      <Tx style={{ fontSize: 20, fontWeight: '700', color }}>{label}</Tx>
    </Press>
  );
}

function SoftButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Press
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.soft, { opacity: pressed ? 0.6 : 1 }]}>
      <Tx style={{ fontSize: Size.body, fontWeight: '600', color: '#FFFFFF' }}>{label}</Tx>
    </Press>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, paddingHorizontal: 20, paddingBottom: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', height: 52, gap: 8 },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: Size.body, fontWeight: '600', color: '#FFFFFF' },
  close: { width: 44, height: 44, borderRadius: 22, backgroundColor: SOFT, alignItems: 'center', justifyContent: 'center' },
  middle: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  phase: { fontSize: 24, fontWeight: '700', letterSpacing: 2, color: '#FFFFFF' },
  digits: {
    alignSelf: 'stretch',
    textAlign: 'center',
    fontSize: 136,
    fontWeight: '700',
    color: '#FFFFFF',
    fontVariant: ['tabular-nums'],
    fontFamily: roundedFont,
    marginTop: 4,
  },
  pills: { flexDirection: 'row', alignSelf: 'stretch', justifyContent: 'center', gap: 8, marginTop: 20 },
  pill: { flex: 1, maxWidth: 48, height: 8, borderRadius: 4, backgroundColor: FAINT, overflow: 'hidden' },
  round: { fontSize: 24, fontWeight: '600', color: '#FFFFFF', marginTop: 16 },
  info: { flexDirection: 'row', alignSelf: 'stretch', gap: 10, marginTop: 28 },
  infoBox: { flex: 1, backgroundColor: 'rgba(255,255,255,0.14)', borderRadius: 18, paddingVertical: 12, paddingHorizontal: 16 },
  infoLabel: { fontSize: Size.note, color: MUTED },
  infoValue: { fontSize: Size.big, fontWeight: '700', color: '#FFFFFF' },
  controls: { gap: 10 },
  big: { height: 64, borderRadius: 20, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  soft: { flex: 1, minHeight: 56, borderRadius: Radius.button, backgroundColor: SOFT, alignItems: 'center', justifyContent: 'center' },
});
