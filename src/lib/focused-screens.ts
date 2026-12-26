// Which screens are focused right now, readable from outside React. A mutation that
// finishes late (src/queries/products.ts, checkout) asks "is the screen that started me
// still in front?" before it navigates, instead of yanking the user somewhere else.
import { useFocusEffect } from 'expo-router';
import { useState } from 'react';

const focused = new Set<string>();

let screenSeq = 0;

const isScreenFocused = (key: string) => focused.has(key);

// A key unique to this screen instance: two checkout screens in the stack get two keys.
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
