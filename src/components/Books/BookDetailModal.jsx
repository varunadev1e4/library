import { useState } from 'react';
import Modal from '../UI/Modal';
import { borrowApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { getCoverUrl, getAvailabilityInfo } from '../../utils/helpers';
import { BookOpen, User, Calendar, MapPin, Hash, RefreshCw } from 'lucide-react';

export default function BookDetailModal({ book, isOpen, onClose, onBorrowed }) {
  const { userId } = useAuth();
  const toast = useToast();
  const [borrowing, setBorrowing] = useState(false);
  const [days, setDays] = useState(14);
  if(!book) return null;

  const coverUrl = getCoverUrl(book);
  const avail = getAvailabilityInfo(book);

  const handleBorrow = async () => {
    try {
      setBorrowing(true);
      const result = await borrowApi.borrowBook(book.id, userId, days);
      toast.success(result.message);
      onBorrowed?.(); onClose();
    } catch(err) { toast.error(err.message); }
    finally { setBorrowing(false); }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="" size="lg">
      <div style={{ display:'grid',gridTemplateColumns:'160px 1fr',gap:'2rem' }}>
        <div>
          {coverUrl && <img src={coverUrl} alt={book.title} style={{ width:'100%',borderRadius:'var(--radius-lg)',objectFit:'cover',aspectRatio:'3/4' }} onError={e=>e.target.style.display='none'}/>}
          {!coverUrl && <div className="book-cover-placeholder" style={{ borderRadius:'var(--radius-lg)',display:'flex' }}><BookOpen size={32} style={{ opacity:.3 }}/></div>}
        </div>
        <div>
          <h2 style={{ fontFamily:'var(--font-display)',fontSize:'1.4rem',marginBottom:'.25rem' }}>{book.title}</h2>
          <div style={{ display:'flex',gap:'.5rem',flexWrap:'wrap',marginBottom:'1rem' }}>
            {book.genre && <span className="badge badge-gold">{book.genre}</span>}
            <span className={`badge ${avail.className}`}>{avail.label}</span>
          </div>
          <div style={{ display:'flex',flexDirection:'column',gap:'.5rem',marginBottom:'1rem' }}>
            {[{icon:User,l:'Author',v:book.author},{icon:Calendar,l:'Published',v:book.published_year},{icon:Hash,l:'ISBN',v:book.isbn},{icon:MapPin,l:'Location',v:book.shelf_location}].filter(i=>i.v).map(({icon:I,l,v})=>(
              <div key={l} style={{ display:'flex',alignItems:'center',gap:'.5rem',fontSize:'.875rem' }}>
                <I size={14} style={{ color:'var(--text-muted)',flexShrink:0 }}/><span style={{ color:'var(--text-muted)' }}>{l}:</span><span style={{ color:'var(--text-primary)' }}>{v}</span>
              </div>
            ))}
            <div style={{ display:'flex',alignItems:'center',gap:'.5rem',fontSize:'.875rem' }}>
              <RefreshCw size={14} style={{ color:'var(--text-muted)' }}/><span style={{ color:'var(--text-muted)' }}>Copies:</span>
              <span style={{ color:'var(--text-primary)' }}>{book.available_copies} / {book.total_copies} available</span>
            </div>
          </div>
          {book.description && <p style={{ fontSize:'.875rem',lineHeight:1.7,color:'var(--text-secondary)',marginBottom:'1.25rem' }}>{book.description}</p>}
          {book.available_copies > 0 ? (
            <div style={{ display:'flex',gap:'.75rem',alignItems:'center',flexWrap:'wrap' }}>
              <div className="form-group" style={{ flexDirection:'row',alignItems:'center',gap:'.5rem' }}>
                <label className="form-label" style={{ whiteSpace:'nowrap' }}>Borrow for:</label>
                <select className="form-input" value={days} onChange={e=>setDays(Number(e.target.value))} style={{ width:'auto' }}>
                  <option value={7}>7 days</option><option value={14}>14 days</option>
                </select>
              </div>
              <button className="btn btn-primary" onClick={handleBorrow} disabled={borrowing}>
                {borrowing?'Borrowing…':'Borrow Book'}
              </button>
            </div>
          ) : (
            <div style={{ padding:'.875rem',background:'rgba(224,90,90,.08)',border:'1px solid rgba(224,90,90,.2)',borderRadius:'var(--radius-md)',fontSize:'.875rem',color:'var(--accent-red)' }}>
              All copies are currently borrowed. Check back later.
            </div>
          )}
        </div>
      </div>
    </Modal>
  );
}
