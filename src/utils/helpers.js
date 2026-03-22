export const formatDate = (d, opts = {}) => {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric', ...opts });
};

export const formatTime = (t) => {
  if (!t) return '—';
  const [h, m] = t.split(':');
  const hr = parseInt(h);
  return `${hr % 12 || 12}:${m} ${hr >= 12 ? 'PM' : 'AM'}`;
};

export const getDaysRemaining = (dueDate) =>
  Math.ceil((new Date(dueDate) - new Date()) / 86400000);

export const getCoverUrl = (book) => {
  if (book?.cover_url) return book.cover_url;
  if (book?.isbn) return `https://covers.openlibrary.org/b/isbn/${book.isbn.replace(/-/g, '')}-M.jpg`;
  return null;
};

export const getAvailabilityInfo = (book) => {
  const a = book?.available_copies ?? 0;
  if (a === 0) return { label: 'Unavailable', className: 'badge-red' };
  if (a <= 2)  return { label: `${a} left`,    className: 'badge-amber' };
  return           { label: `${a} available`, className: 'badge-green' };
};

export const truncate = (t = '', n = 80) => t.length > n ? t.slice(0, n) + '…' : t;
export const formatCurrency = (n) => `₹${parseFloat(n || 0).toFixed(2)}`;
export const getSessionCapacity = (s) => Math.round((s.booked_seats / s.max_seats) * 100);

export const debounce = (fn, ms) => {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
};

export const getGreeting = () => {
  const h = new Date().getHours();
  return h < 12 ? 'morning' : h < 17 ? 'afternoon' : 'evening';
};
