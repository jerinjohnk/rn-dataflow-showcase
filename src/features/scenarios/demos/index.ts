// Every scenario's live demo, by scenario id. Typed against the catalog, so adding a
// scenario without a demo (or a demo without a scenario) fails to compile.
import type { ComponentType } from 'react';

import type { ScenarioId } from '../catalog';
import { PersistDemo, RenderFlashDemo } from './cache';
import { DependentDemo, PollingDemo, PrefetchDemo, SearchCancelDemo } from './fetching';
import { ErrorsDemo, FirstLoadDemo, RefetchErrorDemo, StaleDemo } from './reading';
import { LateResultDemo, OfflineDemo, OptimisticDemo } from './writing';

const demoByScenario: Record<ScenarioId, ComponentType> = {
  'first-load': FirstLoadDemo,
  'stale-refetch': StaleDemo,
  'errors-retry': ErrorsDemo,
  'refetch-error': RefetchErrorDemo,
  offline: OfflineDemo,
  optimistic: OptimisticDemo,
  polling: PollingDemo,
  dependent: DependentDemo,
  prefetch: PrefetchDemo,
  'late-result': LateResultDemo,
  'search-cancel': SearchCancelDemo,
  persist: PersistDemo,
  'render-flash': RenderFlashDemo,
};

// Looked up with an id from the URL, which may not be a real scenario.
const demos: Partial<Record<string, ComponentType>> = demoByScenario;

export { demos };
