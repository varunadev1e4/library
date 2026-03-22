import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { BookOpen, LayoutDashboard, BookMarked, Calendar, History, BarChart3, BookCopy, Clock, Users, LogOut, Sun, Moon, X } from 'lucide-react';
import { useState, useEffect } from 'react';

const USER_NAV = [
  { to:'/dashboard', icon:LayoutDashboard, label:'Dashboard' },
  { to:'/books',     icon:BookOpen,        label:'Browse Books' },
  { to:'/my-books',  icon:BookMarked,      label:'My Books' },
  { to:'/sessions',  icon:Calendar,        label:'Book a Session' },
  { to:'/history',   icon:History,         label:'Reading History' },
];
const ADMIN_NAV = [
  { to:'/admin',          icon:BarChart3, label:'Analytics' },
  { to:'/admin/books',    icon:BookCopy,  label:'Manage Books' },
  { to:'/admin/sessions', icon:Clock,     label:'Manage Sessions' },
  { to:'/admin/records',  icon:History,   label:'Borrow Records' },
  { to:'/admin/users',    icon:Users,     label:'Members' },
];

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const { user, logout, isAdmin } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(window.innerWidth < 769);
  useEffect(() => {
    const h = () => setIsMobile(window.innerWidth < 769);
    window.addEventListener('resize', h); return () => window.removeEventListener('resize', h);
  }, []);

  const handleLogout = async () => { await logout(); navigate('/login'); };
  const close = () => setMobileOpen(false);

  const linkStyle = (isActive, admin=false) => ({
    display:'flex', alignItems:'center', gap:'.75rem', padding:'.625rem .75rem',
    borderRadius:'var(--radius-md)', textDecoration:'none', fontSize:'.875rem', fontWeight:500,
    transition:'all .15s ease',
    background: isActive ? `rgba(${admin?'77,184,164':'212,168,83'},.1)` : 'transparent',
    color: isActive ? (admin?'var(--accent-teal)':'var(--accent-gold)') : 'var(--text-secondary)',
    borderLeft: isActive ? `2px solid ${admin?'var(--accent-teal)':'var(--accent-gold)'}` : '2px solid transparent',
  });

  return (
    <>
      {isMobile && mobileOpen && <div onClick={close} style={{ position:'fixed',inset:0,background:'rgba(0,0,0,.6)',zIndex:899,backdropFilter:'blur(4px)' }}/>}
      <aside style={{ position:'fixed',top:0,left:isMobile?(mobileOpen?0:'-280px'):0,width:'260px',height:'100vh',background:'var(--bg-surface)',borderRight:'1px solid var(--border-subtle)',display:'flex',flexDirection:'column',zIndex:900,transition:'left .3s ease',overflowY:'auto' }}>
        {/* Logo */}
        <div style={{ padding:'1.5rem 1.25rem',borderBottom:'1px solid var(--border-subtle)',display:'flex',alignItems:'center',justifyContent:'space-between' }}>
          <div style={{ display:'flex',alignItems:'center',gap:'.75rem' }}>
            <div style={{ width:36,height:36,borderRadius:'10px',background:'linear-gradient(135deg,var(--accent-gold),var(--accent-gold-dim))',display:'flex',alignItems:'center',justifyContent:'center' }}>
              <BookOpen size={18} color="#0d1527"/>
            </div>
            <div>
              <div style={{ fontFamily:'var(--font-display)',fontWeight:700,fontSize:'1.1rem',color:'var(--text-primary)' }}>LibraryOS</div>
              <div style={{ fontSize:'.7rem',color:'var(--accent-gold)',textTransform:'uppercase',letterSpacing:'.08em' }}>{isAdmin?'Admin Console':'Member Portal'}</div>
            </div>
          </div>
          {isMobile && <button onClick={close} className="btn btn-ghost btn-icon"><X size={18}/></button>}
        </div>

        {/* Nav */}
        <nav style={{ flex:1,padding:'1rem .75rem',display:'flex',flexDirection:'column',gap:'.125rem' }}>
          <div style={{ fontSize:'.7rem',fontWeight:600,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'.08em',padding:'.5rem .5rem .25rem' }}>Library</div>
          {USER_NAV.map(({to,icon:Icon,label})=>(
            <NavLink key={to} to={to} onClick={()=>isMobile&&close()} style={({isActive})=>linkStyle(isActive)}>
              <Icon size={16}/>{label}
            </NavLink>
          ))}
          {isAdmin && <>
            <div style={{ fontSize:'.7rem',fontWeight:600,color:'var(--text-muted)',textTransform:'uppercase',letterSpacing:'.08em',padding:'1rem .5rem .25rem' }}>Administration</div>
            {ADMIN_NAV.map(({to,icon:Icon,label})=>(
              <NavLink key={to} to={to} end={to==='/admin'} onClick={()=>isMobile&&close()} style={({isActive})=>linkStyle(isActive,true)}>
                <Icon size={16}/>{label}
              </NavLink>
            ))}
          </>}
        </nav>

        {/* Footer */}
        <div style={{ padding:'.75rem',borderTop:'1px solid var(--border-subtle)' }}>
          <button onClick={toggleTheme} className="btn btn-ghost" style={{ width:'100%',justifyContent:'flex-start',gap:'.75rem',marginBottom:'.25rem' }}>
            {isDark?<Sun size={16}/>:<Moon size={16}/>}{isDark?'Light Mode':'Dark Mode'}
          </button>
          <div style={{ display:'flex',alignItems:'center',gap:'.75rem',padding:'.75rem',borderRadius:'var(--radius-md)',background:'var(--bg-elevated)',marginBottom:'.25rem' }}>
            <div style={{ width:36,height:36,borderRadius:'50%',background:'linear-gradient(135deg,var(--accent-gold),var(--accent-teal))',display:'flex',alignItems:'center',justifyContent:'center',fontSize:'.875rem',fontWeight:700,color:'#0d1527',flexShrink:0 }}>
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div style={{ minWidth:0 }}>
              <div style={{ fontSize:'.875rem',fontWeight:600,color:'var(--text-primary)',whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis' }}>{user?.name}</div>
              <div style={{ fontSize:'.72rem',color:'var(--text-muted)',fontFamily:'monospace' }}>{user?.membership_id}</div>
            </div>
          </div>
          <button onClick={handleLogout} className="btn btn-ghost btn-sm" style={{ width:'100%',justifyContent:'flex-start',gap:'.75rem',color:'var(--accent-red)' }}>
            <LogOut size={16}/>Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
