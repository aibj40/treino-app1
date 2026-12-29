import { StyleSheet, View } from 'react-native';

import { Card, Pt, Screen, Title, Tx } from '@/components/ui';
import { useStore } from '@/lib/store';
import { clock } from '@/lib/timer';
import { Size, roundedFont, useTheme } from '@/theme';

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

export default function History() {
  const t = useTheme();
  const { sessions } = useStore();
  const recent = sessions.filter((s) => Date.now() - s.at < WEEK_MS).length;

  return (
    <Screen>
      <Title en="History" pt="Histórico" />

      <Card style={{ gap: 2 }}>
        <Tx style={{ fontSize: Size.note, fontWeight: '600', color: t.text2 }}>Last 7 days</Tx>
        <View style={{ flexDirection: 'row', alignItems: 'baseline', gap: 8 }}>
          <Tx style={{ fontSize: 44, fontWeight: '700', color: t.text, fontFamily: roundedFont }}>{recent}</Tx>
          <Tx style={{ fontSize: Size.body, color: t.text }}>{recent === 1 ? 'session' : 'sessions'}</Tx>
        </View>
        <Pt>Sessões nos últimos 7 dias</Pt>
      </Card>

      {sessions.length === 0 ? (
        <Card style={{ gap: 4 }}>
          <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>No sessions yet</Tx>
          <Tx style={{ fontSize: Size.body, color: t.text }}>Finish a workout or a timer and it shows up here.</Tx>
          <Pt>Termine um treino ou um contador e ele aparece aqui.</Pt>
        </Card>
      ) : (
        <Card style={{ paddingVertical: 4, gap: 0 }}>
          {sessions.slice(0, 50).map((s, i, all) => (
            <View
              key={s.id}
              style={[
                styles.row,
                i < all.length - 1 && { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: t.line },
              ]}>
              <View style={{ flexShrink: 1 }}>
                <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>{s.name}</Tx>
                <Tx style={{ fontSize: Size.note, color: t.text2 }}>
                  {new Date(s.at).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
                  {s.hiit ? ' · HIIT' : ''}
                  {s.sets ? ` · ${s.sets.length} sets` : ''}
                  {s.inHealth ? ' · Health ✓' : ''}
                </Tx>
              </View>
              <Tx style={{ fontSize: Size.body, color: t.text, fontVariant: ['tabular-nums'] }}>
                {s.workout ? `${Math.max(1, Math.round(s.seconds / 60))} min` : clock(s.seconds)}
              </Tx>
            </View>
          ))}
        </Card>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12, minHeight: 60 },
});
