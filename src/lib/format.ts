// Pure formatting helpers: money, discounts and "5m ago". No React, easy to test.
const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

const formatPrice = (value: number) => currency.format(value);

const discounted = (price: number, discountPercentage: number) =>
  Math.round(price * (1 - discountPercentage / 100) * 100) / 100;

const formatAgo = (timestamp: number, now: number) => {
  const seconds = Math.max(0, Math.round((now - timestamp) / 1000));
  if (seconds < 5) return 'just now';
  if (seconds < 60) return `${seconds}s ago`;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  return `${Math.floor(minutes / 60)}h ago`;
};

// "in 12s", "in 4m": how long until a timestamp in the future.
const formatIn = (timestamp: number, now: number) => {
  const seconds = Math.max(0, Math.ceil((timestamp - now) / 1000));
  if (seconds < 1) return 'now';
  if (seconds < 60) return `in ${seconds}s`;
  return `in ${Math.ceil(seconds / 60)}m`;
};

const formatClock = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const makerLabel = (product: { brand?: string; category: string }) =>
  product.brand ?? product.category.replace(/-/g, ' ');

export { discounted, formatAgo, formatClock, formatIn, formatPrice, makerLabel };
