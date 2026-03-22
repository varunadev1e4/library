/**
 * api.js — All data access through Supabase client
 * No separate backend needed.
 */
import { supabase } from '../lib/supabase';

// ─── helper: throw on Supabase errors ────────────────────────
function check(error) {
  if (error) throw new Error(error.message || 'Database error');
}

// ─── helper: call a PostgreSQL RPC function ───────────────────
async function rpc(fn, params) {
  const { data, error } = await supabase.rpc(fn, params);
  if (error) throw new Error(error.message);
  if (data && data.success === false) throw new Error(data.message);
  return data;
}

// ============================================================
// AUTH
// ============================================================
export const authApi = {
  register: async ({ name, email, password, phone }) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { name, phone } },
    });
    if (error) throw new Error(error.message);
    return data;
  },

  login: async ({ email, password }) => {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
    return data;
  },

  logout: async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  },

  getSession: () => supabase.auth.getSession(),

  onAuthChange: (cb) => supabase.auth.onAuthStateChange(cb),

  getProfile: async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    check(error);
    return data;
  },

  updateProfile: async (userId, updates) => {
    const { data, error } = await supabase
      .from('profiles')
      .update(updates)
      .eq('id', userId)
      .select()
      .single();
    check(error);
    return data;
  },

  updatePassword: async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw new Error(error.message);
  },
};

// ============================================================
// BOOKS
// ============================================================
export const booksApi = {
  getAll: async ({ search = '', genre = '', available = false, sort = 'title', page = 1, limit = 20 } = {}) => {
    let q = supabase
      .from('books')
      .select('*', { count: 'exact' })
      .eq('is_active', true);

    if (search)    q = q.or(`title.ilike.%${search}%,author.ilike.%${search}%,isbn.ilike.%${search}%`);
    if (genre)     q = q.eq('genre', genre);
    if (available) q = q.gt('available_copies', 0);

    const sortMap = {
      title: { col: 'title', asc: true },
      author: { col: 'author', asc: true },
      newest: { col: 'created_at', asc: false },
    };
    const s = sortMap[sort] || sortMap.title;
    q = q.order(s.col, { ascending: s.asc });

    const offset = (page - 1) * limit;
    q = q.range(offset, offset + limit - 1);

    const { data, error, count } = await q;
    check(error);

    // Get distinct genres for filter
    const { data: genreRows } = await supabase
      .from('books')
      .select('genre')
      .eq('is_active', true)
      .not('genre', 'is', null)
      .order('genre');

    const genres = [...new Set((genreRows || []).map(r => r.genre))];

    return {
      books: data || [],
      genres,
      pagination: { page, limit, total: count || 0, totalPages: Math.ceil((count || 0) / limit) },
    };
  },

  getById: async (id) => {
    const { data, error } = await supabase.from('books').select('*').eq('id', id).single();
    check(error);
    return data;
  },

  create: async (book) => {
    const { data, error } = await supabase
      .from('books')
      .insert({ ...book, available_copies: book.total_copies })
      .select()
      .single();
    check(error);
    return data;
  },

  update: async (id, updates) => {
    // Adjust available_copies if total_copies changed
    if (updates.total_copies !== undefined) {
      const { data: current } = await supabase.from('books').select('total_copies, available_copies').eq('id', id).single();
      if (current) {
        const diff = parseInt(updates.total_copies) - current.total_copies;
        updates.available_copies = Math.max(0, current.available_copies + diff);
      }
    }
    const { data, error } = await supabase.from('books').update(updates).eq('id', id).select().single();
    check(error);
    return data;
  },

  delete: async (id) => {
    // Check active borrows first
    const { count } = await supabase
      .from('borrow_records')
      .select('id', { count: 'exact', head: true })
      .eq('book_id', id)
      .in('status', ['borrowed', 'overdue']);
    if (count > 0) throw new Error('Cannot delete book with active borrows');
    const { error } = await supabase.from('books').update({ is_active: false }).eq('id', id);
    check(error);
  },
};

// ============================================================
// BORROWS
// ============================================================
export const borrowApi = {
  // Uses PostgreSQL function for atomic transaction
  borrow: (book_id, days = 14) => rpc('borrow_book', {
    p_book_id: book_id,
    p_user_id: (supabase.auth.getUser()).then ? undefined : undefined, // handled inside RPC via auth.uid()
    p_days: days,
  }),

  // We need the user_id explicitly since RPC uses SECURITY DEFINER
  borrowBook: async (book_id, user_id, days = 14) => rpc('borrow_book', { p_book_id: book_id, p_user_id: user_id, p_days: days }),
  returnBook: async (record_id, user_id) => rpc('return_book', { p_record_id: record_id, p_user_id: user_id }),
  renewBook:  async (record_id, user_id) => rpc('renew_book',  { p_record_id: record_id, p_user_id: user_id }),

  getUserBorrows: async (userId) => {
    // Auto-mark overdue first
    await supabase.rpc('mark_overdue_books');

    const { data, error } = await supabase
      .from('borrow_records')
      .select(`
        *,
        books ( title, author, isbn, genre, cover_url )
      `)
      .eq('user_id', userId)
      .in('status', ['borrowed', 'overdue'])
      .order('due_date', { ascending: true });

    check(error);
    return (data || []).map(r => ({ ...r, ...r.books, books: undefined }));
  },

  getHistory: async (userId, page = 1, limit = 10) => {
    const offset = (page - 1) * limit;
    const { data, error, count } = await supabase
      .from('borrow_records')
      .select(`*, books ( title, author, isbn, genre, cover_url )`, { count: 'exact' })
      .eq('user_id', userId)
      .order('borrow_date', { ascending: false })
      .range(offset, offset + limit - 1);

    check(error);
    return {
      records: (data || []).map(r => ({ ...r, ...r.books, books: undefined })),
      total: count || 0,
    };
  },
};

// ============================================================
// SESSIONS
// ============================================================
export const sessionsApi = {
  getAll: async (userId) => {
    const today = new Date().toISOString().split('T')[0];
    const { data: sessions, error } = await supabase
      .from('sessions')
      .select('*')
      .eq('is_active', true)
      .gte('date', today)
      .order('date')
      .order('start_time');
    check(error);

    // Get user's bookings for these sessions
    let userBookings = [];
    if (userId && sessions?.length) {
      const { data: bk } = await supabase
        .from('bookings')
        .select('session_id, id')
        .eq('user_id', userId)
        .eq('status', 'booked')
        .in('session_id', sessions.map(s => s.id));
      userBookings = bk || [];
    }

    const bookingMap = Object.fromEntries(userBookings.map(b => [b.session_id, b.id]));

    const enriched = (sessions || []).map(s => ({
      ...s,
      user_booked: !!bookingMap[s.id],
      booking_id: bookingMap[s.id] || null,
    }));

    // Group by date
    const byDate = enriched.reduce((acc, s) => {
      const d = s.date;
      if (!acc[d]) acc[d] = [];
      acc[d].push(s);
      return acc;
    }, {});

    return { sessions: enriched, byDate };
  },

  getUserBookings: async (userId) => {
    const today = new Date().toISOString().split('T')[0];
    const { data, error } = await supabase
      .from('bookings')
      .select(`*, sessions ( title, date, start_time, end_time, location, max_seats, booked_seats )`)
      .eq('user_id', userId)
      .eq('status', 'booked')
      .gte('sessions.date', today)
      .order('created_at');
    check(error);
    return (data || []).map(b => ({
      ...b,
      session_title: b.sessions?.title,
      date: b.sessions?.date,
      start_time: b.sessions?.start_time,
      end_time: b.sessions?.end_time,
      location: b.sessions?.location,
    }));
  },

  bookSession:   async (session_id, user_id) => rpc('book_session',   { p_session_id: session_id, p_user_id: user_id }),
  cancelBooking: async (booking_id, user_id) => rpc('cancel_booking', { p_booking_id: booking_id, p_user_id: user_id }),

  // Admin CRUD
  create: async (session) => {
    const { data, error } = await supabase.from('sessions').insert(session).select().single();
    check(error);
    return data;
  },
  update: async (id, updates) => {
    const { data, error } = await supabase.from('sessions').update(updates).eq('id', id).select().single();
    check(error);
    return data;
  },
  delete: async (id) => {
    const { count } = await supabase
      .from('bookings')
      .select('id', { count: 'exact', head: true })
      .eq('session_id', id)
      .eq('status', 'booked');
    if (count > 0) throw new Error('Cannot delete session with active bookings');
    const { error } = await supabase.from('sessions').update({ is_active: false }).eq('id', id);
    check(error);
  },
  getAllForAdmin: async () => {
    const { data, error } = await supabase
      .from('sessions')
      .select('*')
      .order('date', { ascending: false })
      .order('start_time');
    check(error);
    return data || [];
  },
};

// ============================================================
// ADMIN
// ============================================================
export const adminApi = {
  getAnalytics: async () => {
    const [
      { count: total_books },
      { count: total_users },
      { count: active_borrows },
      { count: overdue_count },
      booksData,
      overdueData,
      borrowTrend,
      genreData,
    ] = await Promise.all([
      supabase.from('books').select('id', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'user'),
      supabase.from('borrow_records').select('id', { count: 'exact', head: true }).in('status', ['borrowed','overdue']),
      supabase.from('borrow_records').select('id', { count: 'exact', head: true }).eq('status', 'overdue'),
      // Popular books (borrow count via join)
      supabase.from('borrow_records').select('book_id, books(title, author, cover_url, genre)').not('book_id', 'is', null),
      // Overdue records
      supabase.from('borrow_records').select(`
        id, due_date, borrow_date,
        profiles ( name, email, membership_id ),
        books ( title )
      `).eq('status', 'overdue').order('due_date').limit(10),
      // Borrow trend last 14 days
      supabase.from('borrow_records')
        .select('borrow_date')
        .gte('borrow_date', new Date(Date.now() - 14 * 86400000).toISOString()),
      // Genre stats
      supabase.from('borrow_records').select('book_id, books(genre)').not('book_id', 'is', null),
    ]);

    // Compute popular books
    const bookCount = {};
    (booksData.data || []).forEach(r => {
      const id = r.book_id;
      if (!bookCount[id]) bookCount[id] = { count: 0, ...r.books };
      bookCount[id].count++;
    });
    const popularBooks = Object.entries(bookCount)
      .map(([id, v]) => ({ id, ...v, borrow_count: v.count }))
      .sort((a, b) => b.borrow_count - a.borrow_count)
      .slice(0, 8);

    // Daily borrow trend
    const dayMap = {};
    (borrowTrend.data || []).forEach(r => {
      const d = r.borrow_date?.split('T')[0];
      if (d) dayMap[d] = (dayMap[d] || 0) + 1;
    });
    const dailyBorrows = Object.entries(dayMap)
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date));

    // Genre stats
    const genreMap = {};
    (genreData.data || []).forEach(r => {
      const g = r.books?.genre;
      if (g) genreMap[g] = (genreMap[g] || 0) + 1;
    });
    const genreStats = Object.entries(genreMap)
      .map(([genre, borrow_count]) => ({ genre, borrow_count }))
      .sort((a, b) => b.borrow_count - a.borrow_count);

    // Overdue with enriched info
    const enrichedOverdue = (overdueData.data || []).map(r => ({
      ...r,
      user_name: r.profiles?.name,
      user_email: r.profiles?.email,
      membership_id: r.profiles?.membership_id,
      book_title: r.books?.title,
      days_overdue: Math.ceil((Date.now() - new Date(r.due_date).getTime()) / 86400000),
      fine: Math.ceil((Date.now() - new Date(r.due_date).getTime()) / 86400000) * 5,
    }));

    return {
      totals: { total_books, total_users, active_borrows, overdue_count },
      popularBooks,
      overdueBooks: enrichedOverdue,
      dailyBorrows,
      genreStats,
    };
  },

  getBorrowRecords: async ({ status = '', search = '', page = 1, limit = 20 } = {}) => {
    let q = supabase
      .from('borrow_records')
      .select(`*, profiles(name, email, membership_id), books(title, author, isbn)`, { count: 'exact' })
      .order('created_at', { ascending: false });

    if (status) q = q.eq('status', status);

    const offset = (page - 1) * limit;
    q = q.range(offset, offset + limit - 1);

    const { data, error, count } = await q;
    check(error);

    const records = (data || []).map(r => ({
      ...r,
      user_name: r.profiles?.name,
      user_email: r.profiles?.email,
      membership_id: r.profiles?.membership_id,
      book_title: r.books?.title,
      book_author: r.books?.author,
    }));

    // Filter by search client-side (Supabase doesn't support cross-table ilike easily)
    const filtered = search
      ? records.filter(r => [r.user_name, r.user_email, r.book_title].some(v => v?.toLowerCase().includes(search.toLowerCase())))
      : records;

    return { records: filtered, total: count || 0 };
  },

  getUsers: async ({ search = '' } = {}) => {
    let q = supabase
      .from('profiles')
      .select(`
        id, name, email, membership_id, phone, is_active, role, created_at
      `)
      .eq('role', 'user')
      .order('created_at', { ascending: false });

    if (search) q = q.or(`name.ilike.%${search}%,email.ilike.%${search}%,membership_id.ilike.%${search}%`);

    const { data, error } = await q;
    check(error);

    // Enrich with borrow counts
    const userIds = (data || []).map(u => u.id);
    if (userIds.length === 0) return [];

    const { data: borrowData } = await supabase
      .from('borrow_records')
      .select('user_id, status')
      .in('user_id', userIds);

    const borrowMap = {};
    (borrowData || []).forEach(r => {
      if (!borrowMap[r.user_id]) borrowMap[r.user_id] = { active: 0, total: 0 };
      borrowMap[r.user_id].total++;
      if (['borrowed', 'overdue'].includes(r.status)) borrowMap[r.user_id].active++;
    });

    return (data || []).map(u => ({
      ...u,
      active_borrows: borrowMap[u.id]?.active || 0,
      total_borrows: borrowMap[u.id]?.total || 0,
    }));
  },
};
