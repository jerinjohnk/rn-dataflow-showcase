import { describeError } from '@/lib/describe-error';

import { StateView } from './state-view';

type Props = { error: unknown; onRetry: () => void; retrying?: boolean };

const QueryErrorView = ({ error, onRetry, retrying }: Props) => {
  const copy = describeError(error);
  return (
    <StateView
      icon={copy.icon}
      tone={copy.canRetry ? 'danger' : 'neutral'}
      title={copy.title}
      body={copy.body}
      actionLabel={copy.canRetry ? 'Try again' : undefined}
      onAction={onRetry}
      actionPending={retrying}
    />
  );
};

export { QueryErrorView };
