import { Clock, MapPin, Users, CheckCircle } from 'lucide-react';
import { formatTime } from '../../utils/helpers';
import { sessionsApi } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { useState } from 'react';

export default function SessionCard({ session, onRefresh }) {
  const { userId } = useAuth();
  const toast = useToast();
  const [loading, setLoading] = useState(false);
  const capPct = Math.round((session.booked_seats / session.max_seats) * 100);
  const available = session.max_seats - session.booked_seats;
  const capColor = capPct >= 90 ? 'var(--accent-red)' : capPct >= 70 ? 'var(--accent-amber)' : 'var(--accent-green)';

  const handleBook = async () => {
    try { setLoading(true); const r = await sessionsApi.bookSession(session.id, userId); toast.success(r.message); onRefresh?.(); }
    catch(err) { toast.error(err.message); } finally { setLoading(false); }
  };
  const handleCancel = async () => {
    try { setLoading(true); const r = await sessionsApi.cancelBooking(session.booking_id, userId); toast.success(r.message); onRefresh?.(); }
    catch(err) { toast.error(err.message); } finally { setLoading(false); }
  };

  return (
    <div className="card" style={{ borderColor:session.user_booked?'rgba(77,184,164,.3)':undefined }}>
      <div style={{ display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:'1rem' }}>
        <div>
          <h4 style={{ color:'var(--text-primary)',marginBottom:'.25rem' }}>{session.title}</h4>
          <div style={{ display:'flex',gap:'1rem',flexWrap:'wrap' }}>
            <span style={{ display:'flex',alignItems:'center',gap:'.375rem',fontSize:'.875rem',color:'var(--text-muted)' }}><Clock size={13}/>{formatTime(session.start_time)} – {formatTime(session.end_time)}</span>
            {session.location && <span style={{ display:'flex',alignItems:'center',gap:'.375rem',fontSize:'.875rem',color:'var(--text-muted)' }}><MapPin size={13}/>{session.location}</span>}
          </div>
        </div>
        {session.user_booked && <span className="badge badge-teal" style={{ display:'flex',alignItems:'center',gap:'.25rem' }}><CheckCircle size={12}/>Booked</span>}
      </div>
      <div style={{ marginBottom:'1rem' }}>
        <div style={{ display:'flex',justifyContent:'space-between',marginBottom:'.375rem' }}>
          <span style={{ display:'flex',alignItems:'center',gap:'.375rem',fontSize:'.8rem',color:'var(--text-muted)' }}><Users size={13}/>{session.booked_seats} / {session.max_seats} seats</span>
          <span style={{ fontSize:'.8rem',color:capColor,fontWeight:500 }}>{available === 0 ? 'Full' : `${available} available`}</span>
        </div>
        <div className="progress-bar"><div className="progress-fill" style={{ width:`${capPct}%`,background:capColor }}/></div>
      </div>
      {session.user_booked
        ? <button className="btn btn-danger btn-sm" onClick={handleCancel} disabled={loading}>{loading?'Cancelling…':'Cancel Booking'}</button>
        : <button className="btn btn-primary btn-sm" onClick={handleBook} disabled={loading||available===0}>{loading?'Booking…':available===0?'Fully Booked':'Reserve Seat'}</button>
      }
    </div>
  );
}
