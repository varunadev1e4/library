import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { borrowApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, getCoverUrl } from '../../utils/helpers';
import Loader from '../../components/UI/Loader';
import EmptyState from '../../components/UI/EmptyState';
import { History, BookOpen, CheckCircle, AlertCircle, Clock, ChevronLeft, ChevronRight } from 'lucide-react';

const STATUS = { returned:{icon:CheckCircle,color:'var(--accent-green)',badge:'badge-teal',label:'Returned'}, borrowed:{icon:Clock,color:'var(--accent-amber)',badge:'badge-amber',label:'Borrowed'}, overdue:{icon:AlertCircle,color:'var(--accent-red)',badge:'badge-red',label:'Overdue'} };

export default function HistoryPage() {
  const { userId } = useAuth();
  const toast = useToast();
  const [records, setRecords] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const LIMIT = 10;

  useEffect(() => {
    if(!userId) return;
    setLoading(true);
    borrowApi.getHistory(userId, page, LIMIT)
      .then(d=>{ setRecords(d.records); setTotal(d.total); })
      .catch(()=>toast.error('Failed to load history'))
      .finally(()=>setLoading(false));
  }, [userId, page]);

  const totalPages = Math.ceil(total/LIMIT);
  if(loading) return <Loader text="Loading history…"/>;

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div><h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Reading History</h1>
          <p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>{total} total borrow{total!==1?'s':''}</p></div>
      </div>
      {records.length===0 ? (
        <EmptyState icon={History} title="No reading history yet" description="Start borrowing books and your history will appear here."
          action={<a href="/books"><button className="btn btn-primary">Discover Books</button></a>}/>
      ) : (
        <>
          <div style={{ display:'flex',flexDirection:'column',gap:'.75rem' }}>
            {records.map(r=>{
              const cfg=STATUS[r.status]||STATUS.borrowed; const SI=cfg.icon; const cover=getCoverUrl(r);
              return (
                <div key={r.id} className="card" style={{ padding:'1rem 1.25rem' }}>
                  <div style={{ display:'flex',alignItems:'center',gap:'1rem' }}>
                    <div style={{ width:40,height:56,borderRadius:'var(--radius-sm)',overflow:'hidden',flexShrink:0,background:'var(--bg-elevated)',display:'flex',alignItems:'center',justifyContent:'center' }}>
                      {cover?<img src={cover} alt={r.title} style={{ width:'100%',height:'100%',objectFit:'cover' }} onError={e=>e.target.style.display='none'}/>:<BookOpen size={16} style={{ opacity:.3 }}/>}
                    </div>
                    <div style={{ flex:1,minWidth:0 }}>
                      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',gap:'1rem',flexWrap:'wrap' }}>
                        <div style={{ minWidth:0 }}>
                          <h4 style={{ color:'var(--text-primary)',fontSize:'.9rem',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis' }}>{r.title}</h4>
                          <p style={{ fontSize:'.78rem',color:'var(--text-muted)',marginTop:'.125rem' }}>{r.author}{r.genre&&` · ${r.genre}`}</p>
                        </div>
                        <span className={`badge ${cfg.badge}`} style={{ display:'flex',alignItems:'center',gap:'.25rem',flexShrink:0 }}><SI size={10}/>{cfg.label}</span>
                      </div>
                      <div style={{ display:'flex',gap:'1.5rem',marginTop:'.5rem',flexWrap:'wrap' }}>
                        <span style={{ fontSize:'.78rem',color:'var(--text-muted)' }}>Borrowed {formatDate(r.borrow_date)}</span>
                        <span style={{ fontSize:'.78rem',color:'var(--text-muted)' }}>Due {formatDate(r.due_date)}</span>
                        {r.returned_date&&<span style={{ fontSize:'.78rem',color:'var(--accent-green)' }}>Returned {formatDate(r.returned_date)}</span>}
                        {r.fine_amount>0&&<span style={{ fontSize:'.78rem',color:'var(--accent-red)',fontWeight:500 }}>Fine: ₹{parseFloat(r.fine_amount).toFixed(2)}</span>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
          {totalPages>1&&(
            <div style={{ display:'flex',alignItems:'center',justifyContent:'center',gap:'.75rem',marginTop:'1.5rem' }}>
              <button className="btn btn-secondary btn-sm" onClick={()=>setPage(p=>p-1)} disabled={page<=1}><ChevronLeft size={16}/>Prev</button>
              <span style={{ fontSize:'.875rem',color:'var(--text-muted)' }}>{page}/{totalPages}</span>
              <button className="btn btn-secondary btn-sm" onClick={()=>setPage(p=>p+1)} disabled={page>=totalPages}>Next<ChevronRight size={16}/></button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
