import { router } from 'expo-router';
import { View } from 'react-native';

import { Button, Card, Pill, Pt, Screen, Title, Tx } from '@/components/ui';
import { DEFAULT_ID, useStore } from '@/lib/store';
import { Size, useTheme } from '@/theme';

type Day = { en: string; pt: string; tag: string; kind: 'gym' | 'hiit' | 'rest' };

const HIIT: Day = { en: 'HIIT 20 min', pt: 'HIIT de 20 minutos', tag: 'HIIT', kind: 'hiit' };

/** The week from BRIEF.md 5.1, indexed like Date.getDay(): 0 is Sunday. */
const PLAN: Day[] = [
  { en: 'Rest day', pt: 'Dia de descanso', tag: 'Rest', kind: 'rest' },
  { en: 'Workout A', pt: 'Treino A, corpo todo', tag: 'A', kind: 'gym' },
  HIIT,
  { en: 'Workout B', pt: 'Treino B, corpo todo', tag: 'B', kind: 'gym' },
  HIIT,
  { en: 'Workout C', pt: 'Treino C, corpo todo', tag: 'C', kind: 'gym' },
  HIIT,
];

const WEEK = [1, 2, 3, 4, 5, 6, 0];
const LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

export default function Today() {
  const t = useTheme();
  const { presets } = useStore();
  const now = new Date();
  const today = now.getDay();
  const plan = PLAN[today];
  const date = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase();
  const hiitPreset = presets.find((p) => p.hiit);

  const start = (id: string) => router.push({ pathname: '/timer-run', params: { id } });

  return (
    <Screen>
      <Title eyebrow={date} en="Today" pt="Hoje" />

      <Card>
        <Pill>{plan.kind === 'gym' ? 'Gym day' : plan.kind === 'hiit' ? 'HIIT day' : 'Recovery'}</Pill>
        <View>
          <Tx style={{ fontSize: Size.h2, fontWeight: '700', color: t.text }}>{plan.en}</Tx>
          <Pt>{plan.pt}</Pt>
        </View>
        {plan.kind === 'gym' ? (
          <>
            <Tx style={{ fontSize: Size.body, color: t.text }}>Start with the 5 minute warm-up.</Tx>
            <Button label="Start warm-up" onPress={() => start(DEFAULT_ID)} />
          </>
        ) : plan.kind === 'hiit' ? (
          <>
            <Tx style={{ fontSize: Size.body, color: t.text }}>Use your interval timer for today&apos;s session.</Tx>
            <Button
              label="Start HIIT timer"
              onPress={() => (hiitPreset ? start(hiitPreset.id) : router.navigate('/timer'))}
            />
          </>
        ) : (
          <Tx style={{ fontSize: Size.body, color: t.text }}>Recovery is part of the plan.</Tx>
        )}
      </Card>

      <Card style={{ paddingHorizontal: 16 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
          <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>This week</Tx>
          <Pt>Semana</Pt>
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {WEEK.map((d) => {
            const day = PLAN[d];
            const isToday = d === today;
            const bg = isToday ? t.accent : day.kind === 'gym' ? t.accentSoft : day.kind === 'hiit' ? t.fill : 'transparent';
            const fg = isToday ? t.onAccent : day.kind === 'gym' ? t.accentText : day.kind === 'hiit' ? t.text : t.text2;
            return (
              <View key={d} style={{ flex: 1, alignItems: 'center', gap: 6 }}>
                <Tx
                  style={{
                    fontSize: Size.note,
                    fontWeight: isToday ? '700' : '400',
                    color: isToday ? t.accentText : t.text2,
                  }}>
                  {LETTERS[d]}
                </Tx>
                <View
                  style={{
                    alignSelf: 'stretch',
                    height: 40,
                    borderRadius: 12,
                    backgroundColor: bg,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Tx
                    numberOfLines={1}
                    maxFontSizeMultiplier={1}
                    style={{ fontSize: day.tag.length > 1 ? 14 : Size.note, fontWeight: '700', color: fg }}>
                    {day.tag}
                  </Tx>
                </View>
              </View>
            );
          })}
        </View>
      </Card>

      <Card style={{ gap: 4 }}>
        <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>Coming next</Tx>
        <Tx style={{ fontSize: Size.body, color: t.text }}>
          Workouts A, B and C with sets, loads and the rest timer.
        </Tx>
        <Pt>Em breve: treinos A, B e C com séries, cargas e descanso.</Pt>
      </Card>
    </Screen>
  );
}
