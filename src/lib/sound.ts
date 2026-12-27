import { createAudioPlayer, setAudioModeAsync, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

export type Cue = 'ready' | 'work' | 'rest' | 'done';

const SOURCES: Record<Cue, number> = {
  ready: require('@/assets/sounds/beep-ready.wav'),
  work: require('@/assets/sounds/beep-work.wav'),
  rest: require('@/assets/sounds/beep-rest.wav'),
  done: require('@/assets/sounds/beep-done.wav'),
};

const players: Partial<Record<Cue, AudioPlayer>> = {};

function player(cue: Cue): AudioPlayer {
  return (players[cue] ??= createAudioPlayer(SOURCES[cue]));
}

/**
 * The beep has to sound with the iPhone in silent mode. With `mix` on it plays
 * over other apps' music; with it off, the music pauses while the timer runs.
 */
export async function configureAudio(mix: boolean): Promise<void> {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      interruptionMode: mix ? 'mixWithOthers' : 'doNotMix',
    });
  } catch {
    // Audio is a nice-to-have: never let it break the timer.
  }
}

/** Load the four beeps ahead of time so the first one is not late. */
export function preloadCues(): void {
  try {
    (Object.keys(SOURCES) as Cue[]).forEach(player);
  } catch {}
}

export function playCue(cue: Cue, opts: { sound: boolean; haptics: boolean }): void {
  if (opts.sound) {
    try {
      const p = player(cue);
      p.seekTo(0)
        .then(() => p.play())
        .catch(() => {});
    } catch {}
  }
  if (opts.haptics) {
    const type =
      cue === 'done' ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Warning;
    Haptics.notificationAsync(type).catch(() => {});
  }
}
