import { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { sessionsApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';
import SessionCard from '../../components/Sessions/SessionCard';
import Loader from '../../components/UI/Loader';
import EmptyState from '../../components/UI/EmptyState';
import { Calendar } from 'lucide-react';

export default function SessionsPage() {
  const { userId } = useAuth();
  const toast = useToast();
  const [byDate, setByDate] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try { const res = await sessionsApi.getAll(userId); setByDate(res.byDate||{}); }
    catch { toast.error('Failed to load sessions'); }
    finally { setLoading(false); }
  };
  useEffect(() => { if(userId) load(); }, [userId]);

  const dates = Object.keys(byDate).sort();
  if(loading) return <Loader text="Loading sessions…"/>;

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div><h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Book a Session</h1>
          <p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>Reserve your study seat at the library</p></div>
      </div>
      {dates.length===0 ? <EmptyState icon={Calendar} title="No upcoming sessions" description="No sessions have been scheduled yet. Check back later."/> : (
        <div style={{ display:'flex',flexDirection:'column',gap:'2rem' }}>
          {dates.map(date=>{
            const sessions=byDate[date]||[];
            const d=new Date(date+'T00:00:00');
            const isToday=date===new Date().toISOString().split('T')[0];
            return (
              <div key={date}>
                <div style={{ display:'flex',alignItems:'center',gap:'.75rem',marginBottom:'1rem' }}>
                  <div style={{ display:'flex',flexDirection:'column',alignItems:'center',width:52,padding:'.5rem',background:isToday?'var(--accent-gold)':'var(--bg-elevated)',borderRadius:'var(--radius-md)',color:isToday?'#0d1527':'var(--text-secondary)' }}>
                    <span style={{ fontSize:'.65rem',fontWeight:700,textTransform:'uppercase',letterSpacing:'.05em' }}>{d.toLocaleDateString('en',{weekday:'short'})}</span>
                    <span style={{ fontSize:'1.4rem',fontFamily:'var(--font-display)',fontWeight:700,lineHeight:1 }}>{d.getDate()}</span>
                    <span style={{ fontSize:'.65rem',opacity:.7 }}>{d.toLocaleDateString('en',{month:'short'})}</span>
                  </div>
                  <div>
                    <h3 style={{ color:'var(--text-primary)',fontFamily:'var(--font-display)' }}>{isToday?'Today':d.toLocaleDateString('en',{weekday:'long'})}</h3>
                    <p style={{ fontSize:'.8rem',color:'var(--text-muted)' }}>{sessions.length} session{sessions.length!==1?'s':''}</p>
                  </div>
                </div>
                <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fill,minmax(280px,1fr))',gap:'1rem' }}>
                  {sessions.map(s=><SessionCard key={s.id} session={s} onRefresh={load}/>)}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
