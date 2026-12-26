import { getAppState, useAppStore } from './app-store';

const initial = getAppState();

const cart = () => getAppState().cart;

beforeEach(() => useAppStore.setState(initial, true));

describe('cart', () => {
  it('adds new products to the top and counts repeats', () => {
    cart().actions.added(2);
    cart().actions.added(7);
    cart().actions.added(2);
    expect(cart().order).toEqual([7, 2]);
    expect(cart().lines).toEqual({ 2: 2, 7: 1 });
  });

  it('removes a line when its quantity reaches zero', () => {
    cart().actions.added(2);
    cart().actions.added(7);
    cart().actions.quantityChanged(2, 0);
    expect(cart().order).toEqual([7]);
    expect(cart().lines).toEqual({ 7: 1 });
  });

  it('subtracts only what was ordered, keeping items added while paying', () => {
    cart().actions.added(2);
    cart().actions.added(7);
    cart().actions.quantityChanged(2, 4);
    cart().actions.ordered([
      { id: 2, quantity: 3 },
      { id: 7, quantity: 1 },
    ]);
    expect(cart().lines).toEqual({ 2: 1 });
    expect(cart().order).toEqual([2]);
  });

  it('removes and clears', () => {
    cart().actions.added(1);
    cart().actions.added(2);
    cart().actions.removed(1);
    expect(cart().order).toEqual([2]);
    cart().actions.cleared();
    expect(cart().order).toEqual([]);
    expect(cart().lines).toEqual({});
  });

  it('a no-op action keeps the same state, so no subscriber re-renders', () => {
    cart().actions.added(1);
    const listener = jest.fn();
    const unsubscribe = useAppStore.subscribe(listener);
    const before = getAppState();

    cart().actions.quantityChanged(1, 1);
    cart().actions.removed(99);

    expect(getAppState()).toBe(before);
    expect(listener).not.toHaveBeenCalled();
    unsubscribe();
  });

  it('actions keep their identity across updates', () => {
    const { actions } = cart();
    actions.added(1);
    expect(cart().actions).toBe(actions);
  });
});

describe('saved', () => {
  it('toggles an id on and off', () => {
    getAppState().saved.actions.toggled(5);
    getAppState().saved.actions.toggled(6);
    expect(getAppState().saved.ids).toEqual([6, 5]);
    getAppState().saved.actions.toggled(5);
    expect(getAppState().saved.ids).toEqual([6]);
  });
});

describe('persistence', () => {
  it('persists data but never actions or the one-shot failNext counter', () => {
    cart().actions.added(3);
    getAppState().lab.actions.failNextQueued(2);

    const saved = useAppStore.persist.getOptions().partialize?.(getAppState()) as Record<
      string,
      Record<string, unknown>
    >;

    expect(saved.cart).toEqual({ lines: { 3: 1 }, order: [3] });
    expect(saved.lab).not.toHaveProperty('failNext');
    expect(JSON.stringify(saved)).not.toContain('actions');
  });

  it('restoring a saved copy keeps the actions in place', async () => {
    const { actions } = cart();
    const merge = useAppStore.persist.getOptions().merge!;
    const merged = merge({ cart: { lines: { 4: 2 }, order: [4] } }, getAppState());
    expect(merged.cart.lines).toEqual({ 4: 2 });
    expect(merged.cart.actions).toBe(actions);
  });
});
