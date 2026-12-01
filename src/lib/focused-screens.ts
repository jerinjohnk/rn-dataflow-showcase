import { useFocusEffect } from 'expo-router';
import { useState } from 'react';

const focused = new Set<string>();

let screenSeq = 0;

const isScreenFocused = (key: string) => focused.has(key);

const useScreenKey = (prefix: string) => {
  const [key] = useState(() => {
    screenSeq += 1;
    return `${prefix}-${screenSeq}`;
  });

  useFocusEffect(() => {
    focused.add(key);
    return () => {
      focused.delete(key);
    };
  });

  return key;
};

export { isScreenFocused, useScreenKey };
