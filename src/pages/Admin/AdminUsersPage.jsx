import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';
import Loader from '../../components/UI/Loader';
import { Search } from 'lucide-react';
export default function AdminUsersPage() {
  const toast=useToast(); const [users,setUsers]=useState([]); const [loading,setLoading]=useState(true); const [search,setSearch]=useState('');
  const load=async()=>{setLoading(true);try{setUsers(await adminApi.getUsers({search}));}catch{toast.error('Failed');}finally{setLoading(false);}};
  useEffect(()=>{load();},[]);
  useEffect(()=>{const t=setTimeout(load,400);return()=>clearTimeout(t);},[search]);
  if(loading) return <Loader text="Loading members…"/>;
  return (
    <div className="animate-fade-in">
      <div className="section-header"><div><h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Members</h1><p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>{users.length} registered</p></div></div>
      <div className="search-bar" style={{ marginBottom:'1.25rem',maxWidth:360 }}><Search size={16}/><input className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="Name, email, ID…" value={search} onChange={e=>setSearch(e.target.value)}/></div>
      <div className="table-wrapper"><table>
        <thead><tr><th>Member</th><th>Membership ID</th><th>Active</th><th>Total</th><th>Joined</th><th>Status</th></tr></thead>
        <tbody>{users.map(u=>(
          <tr key={u.id}>
            <td><div style={{ display:'flex',alignItems:'center',gap:'.75rem' }}>
              <div style={{ width:32,height:32,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent-gold),var(--accent-teal))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.8rem',fontWeight:700,color:'#0d1527',flexShrink:0 }}>{u.name?.[0]?.toUpperCase()}</div>
              <div><div style={{ fontWeight:500,color:'var(--text-primary)',fontSize:'.875rem' }}>{u.name}</div><div style={{ fontSize:'.75rem',color:'var(--text-muted)' }}>{u.email}</div></div>
            </div></td>
            <td style={{ fontFamily:'monospace',fontSize:'.8rem',color:'var(--text-secondary)' }}>{u.membership_id}</td>
            <td style={{ color:parseInt(u.active_borrows)>0?'var(--accent-amber)':'var(--text-muted)',fontWeight:500 }}>{u.active_borrows}</td>
            <td style={{ color:'var(--text-secondary)',fontSize:'.875rem' }}>{u.total_borrows}</td>
            <td style={{ fontSize:'.8rem',color:'var(--text-secondary)' }}>{formatDate(u.created_at)}</td>
            <td><span className={`badge ${u.is_active?'badge-green':'badge-red'}`}>{u.is_active?'Active':'Inactive'}</span></td>
          </tr>
        ))}{users.length===0&&<tr><td colSpan={6} style={{ textAlign:'center',padding:'3rem',color:'var(--text-muted)' }}>No members</td></tr>}</tbody>
      </table></div>
    </div>
  );
}
