import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BookOpen, Eye, EyeOff } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email:'', password:'' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      setLoading(true);
      await login(form);
      // Navigation happens after auth state change resolves profile
      setTimeout(() => navigate('/dashboard'), 300);
    } catch(err) {
      toast.error(err.message);
    } finally { setLoading(false); }
  };

  return (
    <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:'2rem',background:'var(--bg-base)' }}>
      <div style={{ position:'fixed',top:'-20%',right:'-10%',width:'600px',height:'600px',borderRadius:'50%',background:'radial-gradient(circle,rgba(212,168,83,.06) 0%,transparent 70%)',pointerEvents:'none' }}/>
      <div style={{ position:'fixed',bottom:'-20%',left:'-10%',width:'500px',height:'500px',borderRadius:'50%',background:'radial-gradient(circle,rgba(77,184,164,.05) 0%,transparent 70%)',pointerEvents:'none' }}/>
      <div style={{ width:'100%',maxWidth:420 }} className="animate-slide-up">
        <div style={{ textAlign:'center',marginBottom:'2.5rem' }}>
          <div style={{ width:64,height:64,borderRadius:'18px',background:'linear-gradient(135deg,var(--accent-gold),var(--accent-gold-dim))',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 1.25rem',boxShadow:'var(--glow-gold)' }}>
            <BookOpen size={28} color="#0d1527"/>
          </div>
          <h1 style={{ fontFamily:'var(--font-display)',fontSize:'2rem',marginBottom:'.375rem' }}>LibraryOS</h1>
          <p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>Sign in to your library account</p>
        </div>
        <div className="card card-elevated" style={{ padding:'2rem' }}>
          <form onSubmit={handleSubmit} style={{ display:'flex',flexDirection:'column',gap:'1.25rem' }}>
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input type="email" className="form-input" placeholder="you@example.com" value={form.email} onChange={e=>setForm(f=>({...f,email:e.target.value}))} required autoComplete="email"/>
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input type={showPass?'text':'password'} className="form-input" placeholder="Your password" value={form.password} onChange={e=>setForm(f=>({...f,password:e.target.value}))} required style={{ paddingRight:'3rem' }}/>
                <button type="button" onClick={()=>setShowPass(!showPass)} style={{ position:'absolute',right:'.75rem',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)',display:'flex' }}>
                  {showPass?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>
              {loading?'Signing in…':'Sign In'}
            </button>
          </form>
          <hr className="divider"/>
          <div style={{ fontSize:'.8rem',color:'var(--text-muted)',marginBottom:'1rem' }}>
            <strong style={{ color:'var(--text-secondary)',display:'block',marginBottom:'.5rem' }}>Demo accounts:</strong>
            <div style={{ display:'flex',flexDirection:'column',gap:'.25rem' }}>
              <span>👤 User: any registered account</span>
              <span>🔑 Admin: <code style={{ color:'var(--accent-gold)' }}>admin@library.com</code></span>
            </div>
          </div>
          <p style={{ textAlign:'center',fontSize:'.875rem',color:'var(--text-muted)' }}>
            No account? <Link to="/register" style={{ color:'var(--accent-gold)',fontWeight:500 }}>Create one free</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
