import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { BookOpen, Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name:'',email:'',password:'',phone:'' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async e => {
    e.preventDefault();
    if(form.password.length < 6) { toast.error('Password must be at least 6 characters'); return; }
    try {
      setLoading(true);
      await register(form);
      toast.success('Welcome to LibraryOS! Check your email to confirm your account.');
      navigate('/login');
    } catch(err) { toast.error(err.message); }
    finally { setLoading(false); }
  };

  const f = (key) => ({ value:form[key], onChange:e=>setForm(p=>({...p,[key]:e.target.value})) });

  return (
    <div style={{ minHeight:'100vh',display:'flex',alignItems:'center',justifyContent:'center',padding:'2rem',background:'var(--bg-base)' }}>
      <div style={{ width:'100%',maxWidth:440 }} className="animate-slide-up">
        <div style={{ textAlign:'center',marginBottom:'2rem' }}>
          <div style={{ width:64,height:64,borderRadius:'18px',background:'linear-gradient(135deg,var(--accent-gold),var(--accent-gold-dim))',display:'flex',alignItems:'center',justifyContent:'center',margin:'0 auto 1.25rem',boxShadow:'var(--glow-gold)' }}>
            <BookOpen size={28} color="#0d1527"/>
          </div>
          <h1 style={{ fontFamily:'var(--font-display)',fontSize:'1.8rem',marginBottom:'.375rem' }}>Join LibraryOS</h1>
          <p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>Create your free library membership</p>
        </div>
        <div className="card card-elevated" style={{ padding:'2rem' }}>
          <form onSubmit={handleSubmit} style={{ display:'flex',flexDirection:'column',gap:'1.25rem' }}>
            <div className="form-group"><label className="form-label">Full Name</label><input type="text" className="form-input" placeholder="John Doe" required {...f('name')}/></div>
            <div className="form-group"><label className="form-label">Email Address</label><input type="email" className="form-input" placeholder="you@example.com" required {...f('email')}/></div>
            <div className="form-group"><label className="form-label">Phone (optional)</label><input type="tel" className="form-input" placeholder="+91 9876543210" {...f('phone')}/></div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <div style={{ position:'relative' }}>
                <input type={showPass?'text':'password'} className="form-input" placeholder="Minimum 6 characters" required style={{ paddingRight:'3rem' }} {...f('password')}/>
                <button type="button" onClick={()=>setShowPass(!showPass)} style={{ position:'absolute',right:'.75rem',top:'50%',transform:'translateY(-50%)',background:'none',border:'none',cursor:'pointer',color:'var(--text-muted)',display:'flex' }}>
                  {showPass?<EyeOff size={16}/>:<Eye size={16}/>}
                </button>
              </div>
            </div>
            <button type="submit" className="btn btn-primary btn-full btn-lg" disabled={loading}>{loading?'Creating account…':'Create Account'}</button>
          </form>
          <hr className="divider"/>
          <p style={{ textAlign:'center',fontSize:'.875rem',color:'var(--text-muted)' }}>
            Already a member? <Link to="/login" style={{ color:'var(--accent-gold)',fontWeight:500 }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
