import { BookOpen } from 'lucide-react';
import { getCoverUrl, getAvailabilityInfo, truncate } from '../../utils/helpers';
export default function BookCard({ book, onClick }) {
  const coverUrl = getCoverUrl(book);
  const avail = getAvailabilityInfo(book);
  return (
    <div className="book-card" onClick={()=>onClick?.(book)}>
      <div style={{ position:'relative' }}>
        {coverUrl && <img src={coverUrl} alt={book.title} className="book-cover" onError={e=>{e.target.style.display='none';e.target.nextSibling.style.display='flex';}}/>}
        <div className="book-cover-placeholder" style={{ display:coverUrl?'none':'flex' }}>
          <BookOpen size={32} style={{ opacity:.3 }}/><span style={{ fontSize:'.75rem' }}>{truncate(book.title,40)}</span>
        </div>
        <div style={{ position:'absolute',top:'.5rem',right:'.5rem' }}><span className={`badge ${avail.className}`} style={{ fontSize:'.65rem' }}>{avail.label}</span></div>
        {book.genre && <div style={{ position:'absolute',bottom:'.5rem',left:'.5rem' }}><span className="badge badge-muted" style={{ fontSize:'.65rem',backdropFilter:'blur(8px)' }}>{book.genre}</span></div>}
      </div>
      <div style={{ padding:'.875rem' }}>
        <div style={{ fontWeight:600,fontSize:'.875rem',color:'var(--text-primary)',lineHeight:1.3,marginBottom:'.25rem',display:'-webkit-box',WebkitLineClamp:2,WebkitBoxOrient:'vertical',overflow:'hidden' }}>{book.title}</div>
        <div style={{ fontSize:'.78rem',color:'var(--text-muted)' }}>{truncate(book.author,30)}</div>
      </div>
    </div>
  );
}
