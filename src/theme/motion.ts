import { Easing } from 'react-native-reanimated';

const duration = {
  instant: 120,
  fast: 180,
  base: 260,
  slow: 420,
  shimmer: 1200,
  flash: 650,
};

const easeOut = Easing.bezier(0.22, 1, 0.36, 1);

const spring = {
  press: { damping: 18, stiffness: 320, mass: 0.6 },
  pop: { damping: 10, stiffness: 260, mass: 0.6 },
  settle: { damping: 20, stiffness: 180 },
};

export { duration, easeOut, spring };
