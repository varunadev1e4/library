import { useEffect } from 'react';
import { X } from 'lucide-react';
export default function Modal({ isOpen, onClose, title, children, size='md' }) {
  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);
  useEffect(() => {
    const h = e => { if(e.key==='Escape') onClose(); };
    if(isOpen) window.addEventListener('keydown',h);
    return () => window.removeEventListener('keydown',h);
  }, [isOpen,onClose]);
  if(!isOpen) return null;
  const w = {sm:400,md:520,lg:720}[size]||520;
  return (
    <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal" style={{ maxWidth:w }}>
        <div className="modal-header">
          <h3 style={{ fontFamily:'var(--font-display)' }}>{title}</h3>
          <button onClick={onClose} className="btn btn-ghost btn-icon btn-sm"><X size={18}/></button>
        </div>
        {children}
      </div>
    </div>
  );
}
