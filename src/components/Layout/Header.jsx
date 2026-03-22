import { Menu, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
export default function Header({ onMenuClick }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const onSearch = e => { e.preventDefault(); if(q.trim()) { navigate(`/books?search=${encodeURIComponent(q.trim())}`); setQ(''); } };
  return (
    <header style={{ height:'var(--header-height)',background:'var(--bg-surface)',borderBottom:'1px solid var(--border-subtle)',display:'flex',alignItems:'center',padding:'0 1.5rem',gap:'1rem',position:'sticky',top:0,zIndex:100 }}>
      <button className="btn btn-ghost btn-icon" onClick={onMenuClick} style={{ display:'flex' }}><Menu size={20}/></button>
      <form onSubmit={onSearch} style={{ flex:1,maxWidth:480 }}>
        <div className="search-bar">
          <Search size={16}/>
          <input className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="Search books, authors…" value={q} onChange={e=>setQ(e.target.value)}/>
        </div>
      </form>
      <div style={{ marginLeft:'auto',display:'flex',alignItems:'center',gap:'.75rem' }}>
        <span style={{ fontSize:'.875rem',color:'var(--text-muted)' }} className="hide-mobile">
          Hello, <span style={{ color:'var(--text-primary)',fontWeight:500 }}>{user?.name?.split(' ')[0]}</span>
        </span>
        <div style={{ width:36,height:36,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent-gold),var(--accent-teal))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.875rem',fontWeight:700,color:'#0d1527' }}>
          {user?.name?.[0]?.toUpperCase()}
        </div>
      </div>
    </header>
  );
}
