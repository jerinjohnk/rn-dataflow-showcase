import { act, renderHook } from '@testing-library/react-native';

import { useDebouncedValue } from './use-debounced-value';

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

it('emits only the last value once the input has been quiet for the delay', async () => {
  const { result, rerender } = await renderHook(
    ({ value }: { value: string }) => useDebouncedValue(value, 300),
    { initialProps: { value: 'p' } },
  );
  expect(result.current).toBe('p');

  await rerender({ value: 'ph' });
  await act(() => jest.advanceTimersByTime(200));
  await rerender({ value: 'pho' });
  await act(() => jest.advanceTimersByTime(299));
  expect(result.current).toBe('p');

  await act(() => jest.advanceTimersByTime(1));
  expect(result.current).toBe('pho');
});
