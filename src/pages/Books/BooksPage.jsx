import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { booksApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { debounce } from '../../utils/helpers';
import BookCard from '../../components/Books/BookCard';
import BookDetailModal from '../../components/Books/BookDetailModal';
import Loader from '../../components/UI/Loader';
import EmptyState from '../../components/UI/EmptyState';
import { Search, BookOpen, ChevronLeft, ChevronRight } from 'lucide-react';

export default function BooksPage() {
  const toast = useToast();
  const [sp] = useSearchParams();
  const [books, setBooks] = useState([]);
  const [genres, setGenres] = useState([]);
  const [pagination, setPagination] = useState({ page:1,total:0,totalPages:1 });
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [filters, setFilters] = useState({ search:sp.get('search')||'', genre:'', available:false, sort:'title' });

  const fetch = useCallback(async (overrides={}) => {
    setLoading(true);
    try {
      const params = { ...filters, ...overrides, page: overrides.page ?? pagination.page };
      const res = await booksApi.getAll(params);
      setBooks(res.books); setGenres(res.genres);
      setPagination(res.pagination);
    } catch { toast.error('Failed to load books'); }
    finally { setLoading(false); }
  }, [filters, pagination.page]);

  useEffect(() => { fetch(); }, [filters.genre, filters.available, filters.sort, pagination.page]);

  const debouncedSearch = useCallback(debounce(s => fetch({ search:s, page:1 }), 400), []);

  const setFilter = (k, v) => { setFilters(f=>({...f,[k]:v})); setPagination(p=>({...p,page:1})); };

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div><h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Browse Catalog</h1>
          <p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>{pagination.total} books</p></div>
      </div>

      <div style={{ display:'flex',gap:'.75rem',marginBottom:'1.5rem',flexWrap:'wrap',alignItems:'center',background:'var(--bg-surface)',border:'1px solid var(--border-subtle)',borderRadius:'var(--radius-lg)',padding:'1rem' }}>
        <div className="search-bar" style={{ flex:'1',minWidth:240 }}>
          <Search size={16}/>
          <input className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="Title, author, ISBN…"
            value={filters.search} onChange={e=>{ setFilters(f=>({...f,search:e.target.value})); debouncedSearch(e.target.value); }}/>
        </div>
        <select className="form-input" value={filters.genre} onChange={e=>setFilter('genre',e.target.value)} style={{ width:'auto',minWidth:140 }}>
          <option value="">All Genres</option>
          {genres.map(g=><option key={g} value={g}>{g}</option>)}
        </select>
        <select className="form-input" value={filters.sort} onChange={e=>setFilter('sort',e.target.value)} style={{ width:'auto',minWidth:140 }}>
          <option value="title">Sort: Title</option><option value="author">Sort: Author</option>
          <option value="newest">Sort: Newest</option>
        </select>
        <label style={{ display:'flex',alignItems:'center',gap:'.5rem',cursor:'pointer',whiteSpace:'nowrap',fontSize:'.875rem',color:'var(--text-secondary)' }}>
          <input type="checkbox" checked={filters.available} onChange={e=>setFilter('available',e.target.checked)} style={{ accentColor:'var(--accent-gold)',width:16,height:16 }}/>
          Available only
        </label>
      </div>

      {loading ? <Loader text="Browsing catalog…"/> : books.length===0 ? (
        <EmptyState icon={BookOpen} title="No books found" description="Try adjusting your search or filters"
          action={<button className="btn btn-secondary" onClick={()=>setFilters({search:'',genre:'',available:false,sort:'title'})}>Clear Filters</button>}/>
      ) : (
        <>
          <div className="books-grid">
            {books.map(b=><BookCard key={b.id} book={b} onClick={setSelected}/>)}
          </div>
          {pagination.totalPages>1 && (
            <div style={{ display:'flex',alignItems:'center',justifyContent:'center',gap:'.75rem',marginTop:'2rem' }}>
              <button className="btn btn-secondary btn-sm" disabled={pagination.page<=1} onClick={()=>setPagination(p=>({...p,page:p.page-1}))}><ChevronLeft size={16}/>Prev</button>
              <span style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>Page {pagination.page} of {pagination.totalPages}</span>
              <button className="btn btn-secondary btn-sm" disabled={pagination.page>=pagination.totalPages} onClick={()=>setPagination(p=>({...p,page:p.page+1}))}>Next<ChevronRight size={16}/></button>
            </div>
          )}
        </>
      )}

      <BookDetailModal book={selected} isOpen={!!selected} onClose={()=>setSelected(null)} onBorrowed={()=>{ setSelected(null); fetch(); }}/>
    </div>
  );
}
