import { ZodError } from 'zod';

import { HttpError, OfflineError } from '@/api/client';
import type { IconName } from '@/components/ui/icon';

type ErrorCopy = { icon: IconName; title: string; body: string; canRetry: boolean };

const describeError = (error: unknown): ErrorCopy => {
  if (error instanceof OfflineError) {
    return {
      icon: 'wifiOff',
      title: 'You’re offline',
      body: 'We’ll load this as soon as you’re back online.',
      canRetry: false,
    };
  }
  if (error instanceof HttpError && error.status === 404) {
    return {
      icon: 'search',
      title: 'Not found',
      body: 'This item doesn’t exist anymore. We didn’t retry, because it won’t come back.',
      canRetry: false,
    };
  }
  if (error instanceof ZodError) {
    return {
      icon: 'warning',
      title: 'Unexpected response',
      body: 'The server sent data in a shape we don’t understand.',
      canRetry: true,
    };
  }
  if (error instanceof HttpError) {
    return {
      icon: 'warning',
      title: 'Something went wrong',
      body: `The server answered ${error.status}. We already retried twice.`,
      canRetry: true,
    };
  }
  return {
    icon: 'warning',
    title: 'Couldn’t load this',
    body: 'Check your connection and try again.',
    canRetry: true,
  };
};

export { describeError };
