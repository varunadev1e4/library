import { useState, useEffect } from 'react';
import { adminApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { formatDate } from '../../utils/helpers';
import Loader from '../../components/UI/Loader';
import { Search, ChevronLeft, ChevronRight } from 'lucide-react';
const TABS=[{v:'',l:'All'},{v:'borrowed',l:'Borrowed'},{v:'overdue',l:'Overdue'},{v:'returned',l:'Returned'}];
const BADGE={borrowed:'badge-amber',overdue:'badge-red',returned:'badge-teal'};
export default function AdminRecordsPage() {
  const toast=useToast(); const [records,setRecords]=useState([]); const [total,setTotal]=useState(0);
  const [loading,setLoading]=useState(true); const [search,setSearch]=useState(''); const [status,setStatus]=useState(''); const [page,setPage]=useState(1);
  const LIMIT=20;
  const load=async()=>{setLoading(true);try{const r=await adminApi.getBorrowRecords({status,search,page,limit:LIMIT});setRecords(r.records||[]);setTotal(r.total||0);}catch{toast.error('Failed');}finally{setLoading(false);}};
  useEffect(()=>{load();},[status,page]);
  useEffect(()=>{const t=setTimeout(load,400);return()=>clearTimeout(t);},[search]);
  const totalPages=Math.ceil(total/LIMIT);
  return (
    <div className="animate-fade-in">
      <div className="section-header"><div><h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Borrow Records</h1><p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>{total} total</p></div></div>
      <div style={{ display:'flex',gap:'1rem',marginBottom:'1.25rem',flexWrap:'wrap',alignItems:'center' }}>
        <div className="tabs" style={{ flex:'none' }}>{TABS.map(t=><button key={t.v} className={`tab ${status===t.v?'active':''}`} onClick={()=>{setStatus(t.v);setPage(1);}}>{t.l}</button>)}</div>
        <div className="search-bar" style={{ flex:1,maxWidth:320 }}><Search size={16}/><input className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="Search member or book…" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}}/></div>
      </div>
      {loading?<Loader/>:(
        <>
          <div className="table-wrapper"><table><thead><tr><th>Member</th><th>Book</th><th>Borrowed</th><th>Due</th><th>Returned</th><th>Status</th><th>Fine</th></tr></thead>
            <tbody>{records.map(r=>(
              <tr key={r.id}>
                <td><div style={{ fontWeight:500,color:'var(--text-primary)',fontSize:'.875rem' }}>{r.user_name}</div><div style={{ fontSize:'.75rem',color:'var(--text-muted)',fontFamily:'monospace' }}>{r.membership_id}</div></td>
                <td><div style={{ fontWeight:500,color:'var(--text-primary)',fontSize:'.875rem' }}>{r.book_title}</div><div style={{ fontSize:'.75rem',color:'var(--text-muted)' }}>{r.book_author}</div></td>
                <td style={{ fontSize:'.8rem',color:'var(--text-secondary)' }}>{formatDate(r.borrow_date)}</td>
                <td style={{ fontSize:'.8rem',color:r.status==='overdue'?'var(--accent-red)':'var(--text-secondary)',fontWeight:r.status==='overdue'?600:400 }}>{formatDate(r.due_date)}</td>
                <td style={{ fontSize:'.8rem',color:'var(--text-secondary)' }}>{r.returned_date?formatDate(r.returned_date):'—'}</td>
                <td><span className={`badge ${BADGE[r.status]||'badge-muted'}`}>{r.status}</span></td>
                <td style={{ fontSize:'.8rem',color:r.fine_amount>0?'var(--accent-red)':'var(--text-muted)',fontWeight:r.fine_amount>0?600:400 }}>{r.fine_amount>0?`₹${parseFloat(r.fine_amount).toFixed(2)}`:'—'}</td>
              </tr>
            ))}{records.length===0&&<tr><td colSpan={7} style={{ textAlign:'center',padding:'3rem',color:'var(--text-muted)' }}>No records</td></tr>}</tbody>
          </table></div>
          {totalPages>1&&<div style={{ display:'flex',alignItems:'center',justifyContent:'center',gap:'.75rem',marginTop:'1.5rem' }}>
            <button className="btn btn-secondary btn-sm" onClick={()=>setPage(p=>p-1)} disabled={page<=1}><ChevronLeft size={16}/>Prev</button>
            <span style={{ fontSize:'.875rem',color:'var(--text-muted)' }}>{page}/{totalPages}</span>
            <button className="btn btn-secondary btn-sm" onClick={()=>setPage(p=>p+1)} disabled={page>=totalPages}>Next<ChevronRight size={16}/></button>
          </div>}
        </>
      )}
    </div>
  );
}
