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

const formatClock = (timestamp: number) =>
  new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

const makerLabel = (product: { brand?: string; category: string }) =>
  product.brand ?? product.category.replace(/-/g, ' ');

export { discounted, formatAgo, formatClock, formatPrice, makerLabel };
