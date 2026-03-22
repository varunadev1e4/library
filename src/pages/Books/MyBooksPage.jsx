import { useState, useEffect } from 'react';
import { borrowApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { formatDate, getDaysRemaining, getCoverUrl } from '../../utils/helpers';
import Loader from '../../components/UI/Loader';
import EmptyState from '../../components/UI/EmptyState';
import ConfirmDialog from '../../components/UI/ConfirmDialog';
import { BookMarked, RotateCcw, RefreshCw, AlertTriangle, Clock } from 'lucide-react';

export default function MyBooksPage() {
  const { userId } = useAuth();
  const toast = useToast();
  const [borrows, setBorrows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [returning, setReturning] = useState(null);
  const [actionLoading, setActionLoading] = useState(null);

  const load = async () => {
    setLoading(true);
    try { setBorrows(await borrowApi.getUserBorrows(userId)); }
    catch { toast.error('Failed to load borrowed books'); }
    finally { setLoading(false); }
  };
  useEffect(() => { if(userId) load(); }, [userId]);

  const handleReturn = async (r) => {
    setActionLoading(r.id);
    try { const res = await borrowApi.returnBook(r.id, userId); toast.success(res.message); load(); }
    catch(err) { toast.error(err.message); }
    finally { setActionLoading(null); setReturning(null); }
  };
  const handleRenew = async (r) => {
    setActionLoading(r.id+'_r');
    try { const res = await borrowApi.renewBook(r.id, userId); toast.success(res.message); load(); }
    catch(err) { toast.error(err.message); }
    finally { setActionLoading(null); }
  };

  if(loading) return <Loader text="Fetching your books…"/>;

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div><h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>My Books</h1>
          <p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>{borrows.length} / 5 borrow slots used</p></div>
      </div>
      <div style={{ marginBottom:'1.5rem' }}>
        <div style={{ display:'flex',justifyContent:'space-between',fontSize:'.8rem',color:'var(--text-muted)',marginBottom:'.375rem' }}><span>Borrow capacity</span><span>{borrows.length}/5</span></div>
        <div className="progress-bar" style={{ height:8 }}>
          <div className="progress-fill" style={{ width:`${(borrows.length/5)*100}%`,background:borrows.length>=4?'var(--accent-red)':borrows.length>=3?'var(--accent-amber)':'var(--accent-green)' }}/>
        </div>
      </div>

      {borrows.length===0 ? (
        <EmptyState icon={BookMarked} title="No books currently borrowed"
          description="Browse the catalog to find your next read."
          action={<a href="/books"><button className="btn btn-primary">Browse Catalog</button></a>}/>
      ) : (
        <div style={{ display:'flex',flexDirection:'column',gap:'1rem' }}>
          {borrows.map(b=>{
            const days=getDaysRemaining(b.due_date); const late=days<0||b.status==='overdue'; const soon=!late&&days<=3;
            const c=late?'var(--accent-red)':soon?'var(--accent-amber)':'var(--accent-green)';
            const cover=getCoverUrl(b); const fine=b.current_fine||0;
            return (
              <div key={b.id} className="card" style={{ borderLeft:`3px solid ${c}` }}>
                <div style={{ display:'flex',gap:'1.25rem',alignItems:'flex-start' }}>
                  <div style={{ width:64,height:88,borderRadius:'var(--radius-md)',overflow:'hidden',flexShrink:0,background:'var(--bg-elevated)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                    {cover?<img src={cover} alt={b.title} style={{ width:'100%',height:'100%',objectFit:'cover' }} onError={e=>e.target.style.display='none'}/>:<BookMarked size={24} style={{ opacity:.3 }}/>}
                  </div>
                  <div style={{ flex:1,minWidth:0 }}>
                    <div style={{ display:'flex',justifyContent:'space-between',gap:'1rem',flexWrap:'wrap',marginBottom:'.5rem' }}>
                      <div><h4 style={{ color:'var(--text-primary)',marginBottom:'.125rem' }}>{b.title}</h4><p style={{ fontSize:'.8rem',color:'var(--text-muted)' }}>{b.author}</p></div>
                      <span className={`badge ${late?'badge-red':soon?'badge-amber':'badge-green'}`}>{late?'Overdue':soon?'Due Soon':'On Time'}</span>
                    </div>
                    <div style={{ display:'flex',gap:'1.5rem',flexWrap:'wrap',marginBottom:'.875rem' }}>
                      <div style={{ display:'flex',alignItems:'center',gap:'.375rem',fontSize:'.8rem',color:'var(--text-muted)' }}><Clock size={13}/><span>Borrowed: {formatDate(b.borrow_date)}</span></div>
                      <div style={{ display:'flex',alignItems:'center',gap:'.375rem',fontSize:'.8rem',color:c,fontWeight:500 }}>
                        <AlertTriangle size={13}/><span>Due: {formatDate(b.due_date)} ({late?`${Math.abs(days)}d overdue`:days===0?'Today!':`${days}d left`})</span>
                      </div>
                      {late&&fine>0&&<div style={{ fontSize:'.8rem',color:'var(--accent-red)',fontWeight:600 }}>Fine: ₹{fine}</div>}
                      {b.renewed_count>0&&<div style={{ fontSize:'.8rem',color:'var(--text-muted)' }}>Renewed {b.renewed_count}× ({2-b.renewed_count} left)</div>}
                    </div>
                    <div style={{ display:'flex',gap:'.625rem',flexWrap:'wrap' }}>
                      <button className="btn btn-primary btn-sm" onClick={()=>setReturning(b)} disabled={!!actionLoading} style={{ display:'flex',alignItems:'center',gap:'.375rem' }}><RotateCcw size={13}/>Return Book</button>
                      {!late&&b.renewed_count<2&&<button className="btn btn-secondary btn-sm" onClick={()=>handleRenew(b)} disabled={actionLoading===b.id+'_r'} style={{ display:'flex',alignItems:'center',gap:'.375rem' }}><RefreshCw size={13}/>{actionLoading===b.id+'_r'?'Renewing…':'Renew (+7 days)'}</button>}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog isOpen={!!returning} onClose={()=>setReturning(null)} onConfirm={()=>handleReturn(returning)}
        title="Return Book"
        message={`Return "${returning?.title}"? ${returning&&getDaysRemaining(returning.due_date)<0?`Fine: ₹${Math.abs(getDaysRemaining(returning.due_date))*5}`:'No fine will be charged.'}`}
        confirmLabel="Return Book"/>
    </div>
  );
}
