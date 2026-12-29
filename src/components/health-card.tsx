import { useEffect, useState } from 'react';
import { AppState, View } from 'react-native';

import { Button, Card, Pt, Tx } from '@/components/ui';
import { connectHealth, readMorning, type Morning } from '@/lib/health';
import { hours } from '@/lib/sleep';
import { useStore } from '@/lib/store';
import { Size, roundedFont, useTheme } from '@/theme';

/** Asks for the Health permissions and remembers the choice. */
export function ConnectHealth() {
  const { setSetting } = useStore();
  const [failed, setFailed] = useState(false);
  const connect = async () => {
    const ok = await connectHealth();
    setFailed(!ok);
    if (ok) setSetting('health', true);
  };
  return (
    <>
      <Button kind="soft" label="Connect" pt="Conectar" onPress={connect} />
      {failed ? <Pt>Não consegui abrir o Saúde. Tente de novo.</Pt> : null}
    </>
  );
}

/** Today: last night's sleep and heart rate, or the invitation to connect. */
export function HealthCard() {
  const t = useTheme();
  const { ready, settings } = useStore();
  const [data, setData] = useState<Morning | null>(null);
  const on = settings.health;

  useEffect(() => {
    if (!on) return;
    let alive = true;
    const load = () => {
      readMorning().then((m) => {
        if (alive) setData(m);
      });
    };
    load();
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') load();
    });
    return () => {
      alive = false;
      sub.remove();
    };
  }, [on]);

  if (!ready) return null;

  if (!on) {
    return (
      <Card style={{ gap: 10 }}>
        <View>
          <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>Apple Health and Oura</Tx>
          <Pt>Mostra seu sono aqui e grava seus treinos no Saúde.</Pt>
        </View>
        <ConnectHealth />
      </Card>
    );
  }

  const night = data?.night;
  if (!night) {
    return (
      <Card style={{ gap: 2 }}>
        <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>Last night</Tx>
        <Tx style={{ fontSize: Size.body, color: t.text }}>No sleep data yet. Open Oura once and come back.</Tx>
        <Pt>Sem dados de sono ainda. Abra o Oura uma vez e volte aqui.</Pt>
      </Card>
    );
  }

  const value = (big: string, en: string, pt: string) => (
    <View style={{ flex: 1 }}>
      <Tx style={{ fontSize: 26, fontWeight: '700', color: t.text, fontFamily: roundedFont }}>{big}</Tx>
      <Tx style={{ fontSize: Size.note, color: t.text }}>{en}</Tx>
      <Pt>{pt}</Pt>
    </View>
  );

  return (
    <Card style={{ gap: 10 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'baseline' }}>
        <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>Last night</Tx>
        <Tx style={{ fontSize: Size.note, color: t.text2 }}>{night.source}</Tx>
      </View>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        {value(hours(night.minutes), 'Sleep', 'Sono')}
        {data.lowest ? value(`${data.lowest} bpm`, 'Lowest heart rate', 'Menor batimento') : null}
      </View>
      {night.minutes < 360 ? (
        <View>
          <Tx style={{ fontSize: Size.body, color: t.text }}>Short night. A lighter workout is fine today.</Tx>
          <Pt>Dormiu pouco. Se quiser, treine mais leve hoje.</Pt>
        </View>
      ) : null}
    </Card>
  );
}
