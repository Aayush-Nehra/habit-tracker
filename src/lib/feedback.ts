import { createAudioPlayer, type AudioPlayer } from 'expo-audio';
import * as Haptics from 'expo-haptics';

export type Reward = 'progress' | 'completed' | 'day' | 'challenge' | 'undo';

type SoundName = 'tick' | 'chime' | 'fanfare';

// `require` stays inside a function so nothing loads until the first reward (and SSR is untouched).
const loadSource = (name: SoundName) => {
  switch (name) {
    case 'tick':
      return require('@/assets/sounds/tick.wav');
    case 'chime':
      return require('@/assets/sounds/chime.wav');
    case 'fanfare':
      return require('@/assets/sounds/fanfare.wav');
  }
};

const players: Partial<Record<SoundName, AudioPlayer>> = {};

function play(name: SoundName) {
  try {
    const player = (players[name] ??= createAudioPlayer(loadSource(name)));
    player.seekTo(0).catch(() => {});
    player.play();
  } catch {
    // Audio is garnish; never let it break a tap.
  }
}

const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

async function buzz(reward: Reward) {
  try {
    switch (reward) {
      case 'progress':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'undo':
        await Haptics.selectionAsync();
        break;
      case 'completed':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'day':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        await wait(140);
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
        break;
      case 'challenge':
        // A little drum-roll that ends on a success pulse.
        for (let i = 0; i < 3; i++) {
          await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          await wait(110);
        }
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
    }
  } catch {
    // Unsupported device/web: ignore.
  }
}

const SOUNDS: Record<Reward, SoundName | null> = {
  progress: 'tick',
  undo: null,
  completed: 'chime',
  day: 'fanfare',
  challenge: 'fanfare',
};

/** Fire the haptic + sound pair for a reward, honouring the user's settings. */
export function fireReward(reward: Reward, opts: { sound: boolean; haptics: boolean }) {
  if (opts.haptics) void buzz(reward);
  const sound = SOUNDS[reward];
  if (opts.sound && sound) play(sound);
}
