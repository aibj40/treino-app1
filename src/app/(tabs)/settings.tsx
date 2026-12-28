import Constants from 'expo-constants';

import { Button, Card, Screen, Title, Toggle, Tx } from '@/components/ui';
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

      <Tx style={{ fontSize: Size.note, color: t.text2, textAlign: 'center', marginTop: 8 }}>
        {Constants.expoConfig?.name ?? 'Treino'} {Constants.expoConfig?.version ?? ''}
      </Tx>
    </Screen>
  );
}
