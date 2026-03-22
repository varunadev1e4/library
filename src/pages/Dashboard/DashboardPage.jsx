import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { borrowApi, sessionsApi } from '../../services/api';
import { formatDate, formatTime, getDaysRemaining, getGreeting } from '../../utils/helpers';
import { BookOpen, Calendar, AlertTriangle, ArrowRight, BookMarked } from 'lucide-react';
import Loader from '../../components/UI/Loader';

function StatCard({ icon:Icon, value, label, color, bg }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={{ background:bg }}><Icon size={22} color={color}/></div>
      <div><div className="stat-value">{value}</div><div className="stat-label">{label}</div></div>
    </div>
  );
}

export default function DashboardPage() {
  const { user, userId } = useAuth();
  const [borrows, setBorrows] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if(!userId) return;
    Promise.all([borrowApi.getUserBorrows(userId), sessionsApi.getUserBookings(userId)])
      .then(([b, s]) => { setBorrows(b||[]); setBookings(s||[]); })
      .finally(() => setLoading(false));
  }, [userId]);

  if(loading) return <Loader text="Loading your dashboard…"/>;

  const overdue = borrows.filter(b => b.status==='overdue' || getDaysRemaining(b.due_date)<0);
  const dueSoon = borrows.filter(b => { const d=getDaysRemaining(b.due_date); return d>=0&&d<=3&&b.status!=='overdue'; });

  return (
    <div className="animate-fade-in">
      <div style={{ marginBottom:'2rem' }}>
        <h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Good {getGreeting()}, {user?.name?.split(' ')[0]} 👋</h1>
        <p style={{ color:'var(--text-muted)' }}>Member: <span style={{ color:'var(--accent-gold)',fontFamily:'monospace' }}>{user?.membership_id}</span></p>
      </div>

      {(overdue.length>0||dueSoon.length>0) && (
        <div style={{ background:overdue.length>0?'rgba(224,90,90,.08)':'rgba(240,146,58,.08)',border:`1px solid ${overdue.length>0?'rgba(224,90,90,.25)':'rgba(240,146,58,.25)'}`,borderRadius:'var(--radius-lg)',padding:'1rem 1.25rem',marginBottom:'1.5rem',display:'flex',alignItems:'flex-start',gap:'.75rem' }}>
          <AlertTriangle size={18} color={overdue.length>0?'var(--accent-red)':'var(--accent-amber)'} style={{ marginTop:'1px',flexShrink:0 }}/>
          <div>
            <strong style={{ color:overdue.length>0?'var(--accent-red)':'var(--accent-amber)',fontSize:'.875rem' }}>
              {overdue.length>0?`${overdue.length} overdue book${overdue.length>1?'s':''}! Fine accruing daily.`:`${dueSoon.length} book${dueSoon.length>1?'s':''} due within 3 days.`}
            </strong>
            <div style={{ fontSize:'.8rem',color:'var(--text-muted)',marginTop:'.125rem' }}>{(overdue.length>0?overdue:dueSoon).map(b=>b.title).join(', ')}</div>
          </div>
          <Link to="/my-books" style={{ marginLeft:'auto',flexShrink:0 }}><button className="btn btn-sm btn-secondary">View</button></Link>
        </div>
      )}

      <div className="stats-grid" style={{ marginBottom:'2rem' }}>
        <StatCard icon={BookMarked} value={borrows.length}    label="Books Borrowed"    color="var(--accent-gold)"  bg="rgba(212,168,83,.1)"/>
        <StatCard icon={AlertTriangle} value={overdue.length} label="Overdue"           color="var(--accent-red)"   bg="rgba(224,90,90,.1)"/>
        <StatCard icon={Calendar} value={bookings.length}     label="Upcoming Sessions" color="var(--accent-teal)"  bg="rgba(77,184,164,.1)"/>
        <StatCard icon={BookOpen} value={5-borrows.length}    label="Borrows Left"      color="var(--accent-green)" bg="rgba(90,184,138,.1)"/>
      </div>

      <div style={{ display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(340px,1fr))',gap:'1.5rem' }}>
        {/* Current borrows */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">Current Borrows</h3>
            <Link to="/my-books" className="btn btn-ghost btn-sm" style={{ display:'flex',alignItems:'center',gap:'.25rem' }}>All<ArrowRight size={14}/></Link>
          </div>
          {borrows.length===0 ? (
            <div style={{ textAlign:'center',padding:'2rem',color:'var(--text-muted)' }}>
              <BookOpen size={32} style={{ opacity:.3,marginBottom:'.5rem' }}/>
              <p style={{ fontSize:'.875rem' }}>No books borrowed yet</p>
              <Link to="/books"><button className="btn btn-primary btn-sm" style={{ marginTop:'.75rem' }}>Browse Books</button></Link>
            </div>
          ) : borrows.slice(0,4).map(b => {
            const days=getDaysRemaining(b.due_date); const late=days<0||b.status==='overdue';
            const c=late?'var(--accent-red)':days<=3?'var(--accent-amber)':'var(--accent-green)';
            return (
              <div key={b.id} style={{ display:'flex',alignItems:'center',gap:'.75rem',padding:'.75rem',borderRadius:'var(--radius-md)',background:'var(--bg-elevated)',borderLeft:`3px solid ${c}`,marginBottom:'.5rem' }}>
                <BookOpen size={16} style={{ color:'var(--text-muted)',flexShrink:0 }}/>
                <div style={{ flex:1,minWidth:0 }}>
                  <div style={{ fontSize:'.875rem',fontWeight:500,color:'var(--text-primary)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis' }}>{b.title}</div>
                  <div style={{ fontSize:'.75rem',color:'var(--text-muted)' }}>{b.author}</div>
                </div>
                <div style={{ textAlign:'right',flexShrink:0 }}>
                  <div style={{ fontSize:'.75rem',fontWeight:600,color:c }}>{late?`${Math.abs(days)}d overdue`:days===0?'Due today!':`${days}d left`}</div>
                  <div style={{ fontSize:'.7rem',color:'var(--text-muted)' }}>{formatDate(b.due_date)}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Upcoming sessions */}
        <div className="card">
          <div className="section-header">
            <h3 className="section-title">Session Bookings</h3>
            <Link to="/sessions" className="btn btn-ghost btn-sm" style={{ display:'flex',alignItems:'center',gap:'.25rem' }}>Book<ArrowRight size={14}/></Link>
          </div>
          {bookings.length===0 ? (
            <div style={{ textAlign:'center',padding:'2rem',color:'var(--text-muted)' }}>
              <Calendar size={32} style={{ opacity:.3,marginBottom:'.5rem' }}/>
              <p style={{ fontSize:'.875rem' }}>No upcoming sessions</p>
              <Link to="/sessions"><button className="btn btn-primary btn-sm" style={{ marginTop:'.75rem' }}>Book a Session</button></Link>
            </div>
          ) : bookings.slice(0,4).map(b => (
            <div key={b.id} style={{ display:'flex',alignItems:'center',gap:'.75rem',padding:'.75rem',borderRadius:'var(--radius-md)',background:'var(--bg-elevated)',borderLeft:'3px solid var(--accent-teal)',marginBottom:'.5rem' }}>
              <Calendar size={16} style={{ color:'var(--accent-teal)',flexShrink:0 }}/>
              <div style={{ flex:1,minWidth:0 }}>
                <div style={{ fontSize:'.875rem',fontWeight:500,color:'var(--text-primary)' }}>{b.session_title}</div>
                <div style={{ fontSize:'.75rem',color:'var(--text-muted)' }}>{b.location}</div>
              </div>
              <div style={{ textAlign:'right',flexShrink:0 }}>
                <div style={{ fontSize:'.78rem',fontWeight:600,color:'var(--text-primary)' }}>{formatDate(b.date,{month:'short',day:'numeric'})}</div>
                <div style={{ fontSize:'.7rem',color:'var(--text-muted)' }}>{formatTime(b.start_time)}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
