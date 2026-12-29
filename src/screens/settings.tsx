import { ConnectHealth } from '@/components/health-card';
import { BuildCheck, Button, Card, Pt, Screen, Title, Toggle, Tx } from '@/components/ui';
import { playCue } from '@/lib/sound';
import { useStore } from '@/lib/store';
import { Size, useTheme } from '@/theme';

export default function Settings() {
  const t = useTheme();
  const { settings, setSetting } = useStore();

  return (
    <Screen>
      <Title en="Settings" pt="Ajustes" />

      <Card style={{ paddingVertical: 4, gap: 0 }}>
        <Toggle en="Sound" pt="Bipe a cada troca" value={settings.sound} onChange={(v) => setSetting('sound', v)} />
        <Toggle en="Vibration" pt="Vibração" value={settings.haptics} onChange={(v) => setSetting('haptics', v)} />
        <Toggle
          en="Play over music"
          pt="Tocar por cima da música"
          value={settings.mixWithMusic}
          onChange={(v) => setSetting('mixWithMusic', v)}
          last
        />
      </Card>

      <Button
        kind="soft"
        label="Test beep"
        pt="Testar o bipe"
        onPress={() => playCue('work', { sound: true, haptics: settings.haptics })}
      />

      <Card style={{ paddingVertical: 4, gap: 0 }}>
        <Toggle
          en="Portuguese translation"
          pt="Tradução em português"
          value={settings.portuguese}
          onChange={(v) => setSetting('portuguese', v)}
          last
        />
      </Card>

      <Card style={{ gap: 10 }}>
        {settings.health ? (
          <>
            <Toggle
              en="Apple Health"
              pt="Gravar treinos e ler o sono"
              value
              onChange={() => setSetting('health', false)}
              last
            />
            <Tx style={{ fontSize: Size.body, color: t.text }}>
              To use Oura: open Oura, Settings, Apple Health, and turn everything on.
            </Tx>
            <Pt>Para usar o Oura: abra o Oura, Settings, Apple Health, e ligue tudo. Abra o Oura no dia do treino.</Pt>
          </>
        ) : (
          <>
            <Tx style={{ fontSize: Size.body, fontWeight: '600', color: t.text }}>Apple Health and Oura</Tx>
            <Pt>Grava seus treinos no Saúde e mostra o sono medido pelo Oura.</Pt>
            <ConnectHealth />
          </>
        )}
      </Card>

      <BuildCheck />
    </Screen>
  );
}
