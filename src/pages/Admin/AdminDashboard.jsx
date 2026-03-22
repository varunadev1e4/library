import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Loader from '../../components/UI/Loader';
import { BookOpen, Users, AlertTriangle, BarChart3, BookCopy, Calendar, DollarSign } from 'lucide-react';

export default function AdminDashboard() {
  const toast = useToast();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  useEffect(() => { adminApi.getAnalytics().then(setData).catch(()=>toast.error('Failed to load analytics')).finally(()=>setLoading(false)); }, []);
  if(loading) return <Loader text="Loading analytics…"/>;
  if(!data) return null;
  const { totals, popularBooks, overdueBooks, dailyBorrows, genreStats } = data;
  const maxBorrow = Math.max(...(dailyBorrows||[]).map(d=>d.count),1);

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Admin Dashboard</h1>
        <p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>Library overview and analytics</p>
      </div>
      <div className="stats-grid" style={{ marginBottom:'2rem' }}>
        {[
          {icon:BookCopy, v:totals.total_books,    l:'Total Books',       c:'var(--accent-gold)',  bg:'rgba(212,168,83,.1)'},
          {icon:Users,    v:totals.total_users,    l:'Members',          c:'var(--accent-teal)',  bg:'rgba(77,184,164,.1)'},
          {icon:BookOpen, v:totals.active_borrows, l:'Active Borrows',   c:'var(--accent-amber)', bg:'rgba(240,146,58,.1)'},
          {icon:AlertTriangle,v:totals.overdue_count,l:'Overdue',        c:'var(--accent-red)',   bg:'rgba(224,90,90,.1)'},
          {icon:Calendar, v:totals.upcoming_bookings||0,l:'Bookings',    c:'var(--accent-teal)',  bg:'rgba(77,184,164,.1)'},
        ].map(({icon:I,v,l,c,bg})=>(
          <div key={l} className="stat-card"><div className="stat-icon" style={{ background:bg }}><I size={22} color={c}/></div>
            <div><div className="stat-value">{v}</div><div className="stat-label">{l}</div></div></div>
        ))}
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))',gap:'1.5rem',marginBottom:'1.5rem' }}>
        <div className="card">
          <h3 className="section-title" style={{ marginBottom:'1.25rem' }}>Daily Borrows (14 days)</h3>
          {dailyBorrows?.length ? (
            <div style={{ display:'flex',alignItems:'flex-end',gap:4,height:100 }}>
              {dailyBorrows.slice(-14).map((d,i)=>{
                const h=Math.max(4,Math.round((d.count/maxBorrow)*90));
                const date=new Date(d.date);
                return <div key={d.date} style={{ flex:1,display:'flex',flexDirection:'column',alignItems:'center' }}>
                  <div title={`${date.toLocaleDateString('en',{month:'short',day:'numeric'})}: ${d.count}`}
                    style={{ width:'100%',height:h,borderRadius:'3px 3px 0 0',background:'var(--accent-gold)',opacity:.5+.5*(i/14),cursor:'pointer' }}/>
                </div>;
              })}
            </div>
          ) : <p style={{ color:'var(--text-muted)',fontSize:'.875rem',textAlign:'center',padding:'2rem' }}>No data yet</p>}
        </div>

        <div className="card">
          <h3 className="section-title" style={{ marginBottom:'1.25rem' }}>Genre Distribution</h3>
          {genreStats?.slice(0,6).map((g,i)=>{
            const pct=Math.round((g.borrow_count/(genreStats[0]?.borrow_count||1))*100);
            return <div key={g.genre} style={{ marginBottom:'.75rem' }}>
              <div style={{ display:'flex',justifyContent:'space-between',fontSize:'.8rem',marginBottom:'.25rem' }}>
                <span style={{ color:'var(--text-secondary)' }}>{g.genre}</span>
                <span style={{ color:'var(--text-muted)' }}>{g.borrow_count}</span>
              </div>
              <div className="progress-bar"><div className="progress-fill" style={{ width:`${pct}%` }}/></div>
            </div>;
          })}
        </div>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))',gap:'1.5rem' }}>
        <div className="card">
          <h3 className="section-title" style={{ marginBottom:'1.25rem' }}>Most Popular Books</h3>
          {popularBooks?.slice(0,6).map((b,i)=>(
            <div key={b.id} style={{ display:'flex',alignItems:'center',gap:'.75rem',marginBottom:'.75rem' }}>
              <div style={{ width:28,height:28,borderRadius:'var(--radius-sm)',background:i===0?'rgba(212,168,83,.2)':'var(--bg-elevated)',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.8rem',fontWeight:700,color:i===0?'var(--accent-gold)':'var(--text-muted)',flexShrink:0 }}>#{i+1}</div>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ fontSize:'.875rem',color:'var(--text-primary)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis' }}>{b.title}</div>
                <div style={{ fontSize:'.75rem',color:'var(--text-muted)' }}>{b.author}</div>
              </div>
              <span className="badge badge-gold">{b.borrow_count}×</span>
            </div>
          ))}
        </div>

        <div className="card">
          <h3 className="section-title" style={{ marginBottom:'1.25rem',display:'flex',alignItems:'center',gap:'.5rem' }}>
            <AlertTriangle size={16} color="var(--accent-red)"/>Overdue Books
          </h3>
          {overdueBooks?.length===0 ? (
            <p style={{ color:'var(--accent-green)',fontSize:'.875rem' }}>✓ No overdue books!</p>
          ) : overdueBooks?.slice(0,5).map(r=>(
            <div key={r.id} style={{ padding:'.75rem',borderRadius:'var(--radius-md)',background:'rgba(224,90,90,.06)',border:'1px solid rgba(224,90,90,.15)',marginBottom:'.5rem' }}>
              <div style={{ fontSize:'.8rem',fontWeight:600,color:'var(--text-primary)' }}>{r.book_title}</div>
              <div style={{ fontSize:'.75rem',color:'var(--text-muted)' }}>{r.user_name} · {r.membership_id}</div>
              <div style={{ fontSize:'.75rem',color:'var(--accent-red)',marginTop:'.25rem',display:'flex',justifyContent:'space-between' }}>
                <span>{r.days_overdue}d overdue</span><span>Fine: ₹{r.fine}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
