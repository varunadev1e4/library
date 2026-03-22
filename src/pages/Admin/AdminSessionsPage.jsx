import { useState, useEffect } from 'react';
import { sessionsApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate, formatTime, getSessionCapacity } from '../../utils/helpers';
import Modal from '../../components/UI/Modal';
import ConfirmDialog from '../../components/UI/ConfirmDialog';
import Loader from '../../components/UI/Loader';
import { Plus, Pencil, Trash2, Clock } from 'lucide-react';

const EMPTY = { title:'',date:'',start_time:'09:00',end_time:'12:00',max_seats:20,location:'Main Reading Hall' };

export default function AdminSessionsPage() {
  const toast = useToast();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editSession, setEditSession] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);

  const load = async()=>{setLoading(true);try{setSessions(await sessionsApi.getAllForAdmin());}catch{toast.error('Failed');}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);

  const openCreate=()=>{setEditSession(null);setForm(EMPTY);setModalOpen(true);};
  const openEdit=s=>{setEditSession(s);setForm({title:s.title||'',date:s.date||'',start_time:s.start_time?.slice(0,5)||'',end_time:s.end_time?.slice(0,5)||'',max_seats:s.max_seats||20,location:s.location||''});setModalOpen(true);};

  const handleSave=async e=>{
    e.preventDefault();setSaving(true);
    try{editSession?await sessionsApi.update(editSession.id,form):await sessionsApi.create(form);toast.success(editSession?'Updated':'Created');setModalOpen(false);load();}
    catch(err){toast.error(err.message);}finally{setSaving(false);}
  };
  const handleDelete=async()=>{try{await sessionsApi.delete(delTarget.id);toast.success('Deleted');setDelTarget(null);load();}catch(err){toast.error(err.message);}};

  const bulkGenerate=async()=>{
    const slots=[{s:'09:00',e:'12:00',t:'Morning Study Session'},{s:'13:00',e:'16:00',t:'Afternoon Reading Session'},{s:'17:00',e:'20:00',t:'Evening Study Session'}];
    let n=0;
    for(let d=1;d<=7;d++){const dt=new Date();dt.setDate(dt.getDate()+d);const ds=dt.toISOString().split('T')[0];
      for(const sl of slots){try{await sessionsApi.create({title:sl.t,date:ds,start_time:sl.s,end_time:sl.e,max_seats:20,location:'Main Reading Hall'});n++;}catch{}}}
    toast.success(`Created ${n} sessions`);load();
  };

  const today=new Date().toISOString().split('T')[0];
  if(loading) return <Loader text="Loading sessions…"/>;

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div><h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Manage Sessions</h1>
          <p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>{sessions.filter(s=>s.date>=today).length} upcoming</p></div>
        <div style={{ display:'flex',gap:'.625rem' }}>
          <button className="btn btn-secondary" onClick={bulkGenerate}>Auto-gen Week</button>
          <button className="btn btn-primary" onClick={openCreate} style={{ display:'flex',alignItems:'center',gap:'.375rem' }}><Plus size={16}/>New Session</button>
        </div>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Session</th><th>Date</th><th>Time</th><th>Capacity</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {sessions.map(s=>{
              const cap=getSessionCapacity(s); const isPast=s.date<today;
              const capColor=cap>=90?'var(--accent-red)':cap>=70?'var(--accent-amber)':'var(--accent-green)';
              return <tr key={s.id} style={{ opacity:isPast?.6:1 }}>
                <td><div style={{ fontWeight:500,color:'var(--text-primary)',fontSize:'.875rem' }}>{s.title}</div><div style={{ fontSize:'.75rem',color:'var(--text-muted)' }}>{s.location}</div></td>
                <td style={{ fontSize:'.875rem',color:'var(--text-secondary)' }}>{formatDate(s.date)}</td>
                <td><div style={{ display:'flex',alignItems:'center',gap:'.375rem',fontSize:'.875rem',color:'var(--text-secondary)' }}><Clock size={13}/>{formatTime(s.start_time)} – {formatTime(s.end_time)}</div></td>
                <td><div style={{ display:'flex',alignItems:'center',gap:'.5rem' }}>
                  <div style={{ width:60 }}><div className="progress-bar" style={{ height:4 }}><div className="progress-fill" style={{ width:`${cap}%`,background:capColor }}/></div></div>
                  <span style={{ fontSize:'.8rem',color:'var(--text-muted)' }}>{s.booked_seats}/{s.max_seats}</span>
                </div></td>
                <td><span className={`badge ${isPast?'badge-muted':s.is_active?'badge-green':'badge-muted'}`}>{isPast?'Past':s.is_active?'Active':'Inactive'}</span></td>
                <td><div style={{ display:'flex',gap:'.5rem' }}>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>openEdit(s)}><Pencil size={14}/></button>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>setDelTarget(s)} style={{ color:'var(--accent-red)' }}><Trash2 size={14}/></button>
                </div></td>
              </tr>;
            })}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={()=>setModalOpen(false)} title={editSession?'Edit Session':'New Session'}>
        <form onSubmit={handleSave} style={{ display:'flex',flexDirection:'column',gap:'1rem' }}>
          <div className="form-group"><label className="form-label">Title</label><input className="form-input" value={form.title} onChange={e=>setForm(p=>({...p,title:e.target.value}))} placeholder="Morning Study Session"/></div>
          <div className="form-group"><label className="form-label">Date *</label><input type="date" className="form-input" value={form.date} onChange={e=>setForm(p=>({...p,date:e.target.value}))} required min={today}/></div>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem' }}>
            <div className="form-group"><label className="form-label">Start Time</label><input type="time" className="form-input" value={form.start_time} onChange={e=>setForm(p=>({...p,start_time:e.target.value}))} required/></div>
            <div className="form-group"><label className="form-label">End Time</label><input type="time" className="form-input" value={form.end_time} onChange={e=>setForm(p=>({...p,end_time:e.target.value}))} required/></div>
          </div>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem' }}>
            <div className="form-group"><label className="form-label">Max Seats</label><input type="number" className="form-input" value={form.max_seats} onChange={e=>setForm(p=>({...p,max_seats:e.target.value}))} min={1}/></div>
            <div className="form-group"><label className="form-label">Location</label><input className="form-input" value={form.location} onChange={e=>setForm(p=>({...p,location:e.target.value}))}/></div>
          </div>
          <div style={{ display:'flex',gap:'.75rem',justifyContent:'flex-end' }}>
            <button type="button" onClick={()=>setModalOpen(false)} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving…':editSession?'Save':'Create'}</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!delTarget} onClose={()=>setDelTarget(null)} onConfirm={handleDelete} title="Delete Session" message={`Delete "${delTarget?.title}"?`} confirmLabel="Delete" danger/>
    </div>
  );
}
