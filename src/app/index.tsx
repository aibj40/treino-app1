import { useState } from 'react';
import { View } from 'react-native';

import { TabBar, type TabKey } from '@/components/tab-bar';
import { countTouch } from '@/lib/touch-check';
import History from '@/screens/history';
import Settings from '@/screens/settings';
import Timer from '@/screens/timer';
import Today from '@/screens/today';
import { useTheme } from '@/theme';

/** The main screen: one of the four sections, with the app's own tab bar under it. */
export default function Home() {
  const t = useTheme();
  const [tab, setTab] = useState<TabKey>('today');

  return (
    <View style={{ flex: 1, backgroundColor: t.bg }} onTouchStart={countTouch}>
      <View style={{ flex: 1 }}>
        {tab === 'today' ? (
          <Today goTo={setTab} />
        ) : tab === 'timer' ? (
          <Timer />
        ) : tab === 'history' ? (
          <History />
        ) : (
          <Settings />
        )}
      </View>
      <TabBar value={tab} onChange={setTab} />
    </View>
  );
}
