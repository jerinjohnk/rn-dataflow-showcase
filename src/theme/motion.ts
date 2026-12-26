// Animation timing in one place: durations (ms), how long notices stay, press scales,
// easing and springs. Components read these; Reduce Motion is handled where they animate.
import { Easing } from 'react-native-reanimated';

const duration = {
  instant: 120,
  fast: 180,
  base: 260,
  slow: 420,
  shimmer: 1200,
  flash: 650,
  flashIn: 60,
  sweep: 900,
  stagger: 60,
};

// How long a message stays on screen before it hides itself.
const hold = {
  notice: 5000,
  noticeWithAction: 10_000,
  backOnline: 2200,
};

const scale = { press: 0.97, pressSubtle: 0.98, pop: 1.35 };

const easeOut = Easing.bezier(0.22, 1, 0.36, 1);

const spring = {
  press: { damping: 18, stiffness: 320, mass: 0.6 },
  pop: { damping: 10, stiffness: 260, mass: 0.6 },
  settle: { damping: 20, stiffness: 180 },
};

export { duration, easeOut, hold, scale, spring };
