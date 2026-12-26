import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Provider } from 'react-redux';

import type { Customer, JourneyOrder } from '../api';
import { createLegacyStore } from './legacy-store';
import { useBeforeJourney } from './use-before-journey';

jest.mock('../api', () => ({
  ...jest.requireActual('../api'),
  fetchOrder: jest.fn(),
  fetchCustomer: jest.fn(),
}));

const { fetchOrder, fetchCustomer } = jest.requireMock('../api') as {
  fetchOrder: jest.Mock;
  fetchCustomer: jest.Mock;
};

const order = (id: number): JourneyOrder => ({
  id,
  userId: 9,
  total: 120,
  discountedTotal: 99.5,
  totalProducts: 1,
  totalQuantity: 1,
  products: [{ id: 7, title: 'Case', price: 40, quantity: 1, thumbnail: 'x.webp' }],
});

const customer: Customer = {
  id: 9,
  firstName: 'Ana',
  lastName: 'Lee',
  address: { address: '1 Main St', city: 'Springfield', postalCode: '12345' },
} as Customer;

describe('useBeforeJourney', () => {
  it('loads an order picked while another one was still loading', async () => {
    let finishFirst: (value: JourneyOrder) => void = () => {};
    fetchOrder.mockImplementation((id: number) =>
      id === 1
        ? new Promise<JourneyOrder>((resolve) => {
            finishFirst = resolve;
          })
        : Promise.resolve(order(id)),
    );
    fetchCustomer.mockResolvedValue(customer);

    const store = createLegacyStore();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <Provider store={store}>{children}</Provider>
    );
    const { result } = await renderHook(useBeforeJourney, { wrapper });

    await act(async () => result.current.orderPicked(2));
    await act(async () => finishFirst(order(1)));

    await waitFor(() => expect(result.current.phase).toBe('ready'));
    expect(result.current.orderId).toBe(2);
    expect(fetchOrder).toHaveBeenCalledWith(2);
  });
});
