import { router } from 'expo-router';
import { StyleSheet, View } from 'react-native';

import { Press } from '@/components/press';
import { Button, Card, Pill, Pt, Screen, Title, Tx } from '@/components/ui';
import { DEFAULT_ID, useStore } from '@/lib/store';
import { clock, short, totalSeconds, type Preset } from '@/lib/timer';
import { Size, roundedFont, useTheme } from '@/theme';

function summary(p: Preset): string {
  const rest = p.rest > 0 ? ` · rest ${short(p.rest)}` : '';
  return `${p.rounds} × ${short(p.work)}${rest} · ${clock(totalSeconds(p))}`;
}

export default function TimerTab() {
  const t = useTheme();
  const { presets } = useStore();
  const main = presets.find((p) => p.id === DEFAULT_ID) ?? presets[0];
  const others = presets.filter((p) => p.id !== main.id);

  const run = (id: string) => router.push({ pathname: '/timer-run', params: { id } });
  const edit = (id?: string) => router.push(id ? { pathname: '/timer-edit', params: { id } } : '/timer-edit');

  const tile = (value: string, label: string, flex: number) => (
    <View style={[styles.tile, { flex, backgroundColor: t.fill }]}>
      <Tx numberOfLines={1} style={{ fontSize: 20, fontWeight: '700', color: t.text, fontFamily: roundedFont }}>
        {value}
      </Tx>
      <Tx numberOfLines={1} style={{ fontSize: Size.note, color: t.text2 }}>
        {label}
      </Tx>
    </View>
  );

  return (
    <Screen>
      <Title en="Timer" pt="Contador de tempo" />

      <Card style={{ paddingBottom: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Pill>Default</Pill>
          <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>Total {clock(totalSeconds(main))}</Tx>
        </View>
        <View>
          <Tx style={{ fontSize: Size.h2, fontWeight: '700', color: t.text }}>{main.name}</Tx>
          <Pt>Aquecimento padrão</Pt>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {tile(short(main.prep), 'Ready', 1)}
          {tile(`${main.rounds} × ${short(main.work)}`, 'Exercise', 1.5)}
          {tile(short(main.rest), 'Rest', 1)}
        </View>
        <View>
          <Button label="Start" pt="Começar" onPress={() => run(main.id)} />
          <Button kind="text" label="Edit" pt="Editar" onPress={() => edit(main.id)} />
        </View>
      </Card>

      <View style={styles.sectionHead}>
        <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>My timers</Tx>
        <Pt>Meus contadores</Pt>
      </View>

      {others.length > 0 ? (
        <Card style={{ paddingVertical: 4, paddingRight: 8, gap: 0 }}>
          {others.map((p, i) => (
            <View
              key={p.id}
              style={[
                styles.row,
                i < others.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.line },
              ]}>
              <Press
                accessibilityRole="button"
                accessibilityLabel={`Start ${p.name}`}
                onPress={() => run(p.id)}
                style={({ pressed }) => ({ flex: 1, paddingVertical: 12, opacity: pressed ? 0.6 : 1 })}>
                <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>{p.name}</Tx>
                <Tx style={{ fontSize: Size.note, color: t.text2 }}>{summary(p)}</Tx>
              </Press>
              <Press
                accessibilityRole="button"
                accessibilityLabel={`Edit ${p.name}`}
                onPress={() => edit(p.id)}
                style={({ pressed }) => [styles.editHit, { opacity: pressed ? 0.6 : 1 }]}>
                <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.accentText }}>Edit</Tx>
              </Press>
            </View>
          ))}
        </Card>
      ) : (
        <Card style={{ gap: 4 }}>
          <Tx style={{ fontSize: Size.body, color: t.text }}>Create timers for other warm-ups or your HIIT.</Tx>
          <Pt>Crie contadores para outros aquecimentos ou para o HIIT.</Pt>
        </Card>
      )}

      <Button kind="soft" label="+ New timer" pt="Novo contador" onPress={() => edit()} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  tile: { minWidth: 0, borderRadius: 14, paddingVertical: 8, paddingHorizontal: 10 },
  sectionHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    paddingHorizontal: 4,
    paddingTop: 6,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  editHit: { minWidth: 56, height: 44, alignItems: 'center', justifyContent: 'center' },
});
