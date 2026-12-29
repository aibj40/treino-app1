import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';

import type { TabKey } from '@/components/tab-bar';
import { Figure } from '@/components/figure';
import { HealthCard } from '@/components/health-card';
import { Button, Card, Pill, Pt, Screen, Title, Tx } from '@/components/ui';
import { SLOTS, hoursSinceGym, nextLetter, workoutItems, type Letter } from '@/lib/plan';
import { useStore } from '@/lib/store';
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

/** Three of the day's exercises, so it is clear at a glance what comes. */
function Preview({ letter }: { letter: Letter }) {
  const t = useTheme();
  const items = workoutItems(letter).filter((i) => [0, 2, 5].includes(SLOTS.indexOf(i.slot)));
  return (
    <View style={{ flexDirection: 'row', gap: 8 }}>
      {items.map((i) => (
        <View key={i.exercise.id} style={{ flex: 1, borderRadius: 14, backgroundColor: t.fill, paddingVertical: 6 }}>
          <Figure id={i.exercise.id} width="100%" />
        </View>
      ))}
    </View>
  );
}

export default function Today({ goTo }: { goTo: (tab: TabKey) => void }) {
  const t = useTheme();
  const { presets, sessions, activeWorkout } = useStore();
  // The day can change while the app sits in the background: read the clock again on return.
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setNow(new Date());
    });
    return () => sub.remove();
  }, []);
  const today = now.getDay();
  const plan = PLAN[today];
  const date = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }).toUpperCase();
  const hiitPreset = presets.find((p) => p.hiit);
  // A, B, C follow the last gym session, whatever the weekday.
  const letter = activeWorkout?.letter ?? nextLetter(sessions);
  const since = hoursSinceGym(sessions, now.getTime());
  const tooSoon = !activeWorkout && since !== null && since < 48;
  const openWorkout = () => router.push('/workout');

  const start = (id: string) => router.push({ pathname: '/timer-run', params: { id } });

  return (
    <Screen>
      <Title eyebrow={date} en="Today" pt="Hoje" />

      <Card>
        <Pill>
          {activeWorkout ? 'In progress' : plan.kind === 'gym' ? 'Gym day' : plan.kind === 'hiit' ? 'HIIT day' : 'Recovery'}
        </Pill>
        {activeWorkout || plan.kind === 'gym' ? (
          <>
            <View>
              <Tx style={{ fontSize: Size.h2, fontWeight: '700', color: t.text }}>Workout {letter}</Tx>
              <Pt>{activeWorkout ? `Treino ${letter} em andamento` : `Treino ${letter}, corpo todo`}</Pt>
            </View>
            <Preview letter={letter} />
            <View>
              <Tx style={{ fontSize: Size.body, color: t.text }}>
                {activeWorkout
                  ? `${activeWorkout.sets.length} ${activeWorkout.sets.length === 1 ? 'set' : 'sets'} done so far`
                  : '8 exercises · about 50 min'}
              </Tx>
              <Pt>{activeWorkout ? 'Séries feitas até agora' : '8 exercícios, uns 50 minutos'}</Pt>
            </View>
            <Button
              label={activeWorkout ? 'Resume workout' : 'Start workout'}
              pt={activeWorkout ? 'Continuar o treino' : 'Começar o treino'}
              onPress={openWorkout}
            />
          </>
        ) : (
          <>
            <View>
              <Tx style={{ fontSize: Size.h2, fontWeight: '700', color: t.text }}>{plan.en}</Tx>
              <Pt>{plan.pt}</Pt>
            </View>
            {plan.kind === 'hiit' ? (
              <>
                <Tx style={{ fontSize: Size.body, color: t.text }}>Use your interval timer for today&apos;s session.</Tx>
                <Button
                  label="Start HIIT timer"
                  pt="Começar o HIIT"
                  onPress={() => (hiitPreset ? start(hiitPreset.id) : goTo('timer'))}
                />
              </>
            ) : (
              <Tx style={{ fontSize: Size.body, color: t.text }}>Recovery is part of the plan.</Tx>
            )}
            <Button
              kind="text"
              label={plan.kind === 'hiit' ? `Do Workout ${letter} instead` : `Do Workout ${letter} anyway`}
              pt={plan.kind === 'hiit' ? `Fazer o Treino ${letter} no lugar` : `Fazer o Treino ${letter} mesmo assim`}
              onPress={openWorkout}
            />
          </>
        )}
        {tooSoon ? (
          <View>
            <Tx style={{ fontSize: Size.note, color: t.text2 }}>
              Last gym session was {Math.round(since ?? 0)} h ago. The plan asks for 48 h between gym sessions.
            </Tx>
            <Pt>Menos de 48 h desde o último treino de academia.</Pt>
          </View>
        ) : null}
      </Card>

      <HealthCard />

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
    </Screen>
  );
}
