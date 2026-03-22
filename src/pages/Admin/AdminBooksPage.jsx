import { useState, useEffect } from 'react';
import { booksApi } from '../../services/api';
import { useToast } from '../../context/ToastContext';
import { getAvailabilityInfo } from '../../utils/helpers';
import Modal from '../../components/UI/Modal';
import ConfirmDialog from '../../components/UI/ConfirmDialog';
import Loader from '../../components/UI/Loader';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';

const EMPTY = { title:'',author:'',isbn:'',genre:'',description:'',cover_url:'',publisher:'',published_year:'',total_copies:1,shelf_location:'' };
const GENRES = ['Fiction','Non-Fiction','Fantasy','Mystery','Thriller','Romance','Science Fiction','Dystopian','Biography','History','Self-Help','Technology','Philosophy','Psychology','Finance'];

export default function AdminBooksPage() {
  const toast = useToast();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editBook, setEditBook] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [delTarget, setDelTarget] = useState(null);

  const load = async () => { setLoading(true); try { const r=await booksApi.getAll({limit:200}); setBooks(r.books||[]); } catch{toast.error('Failed');} finally{setLoading(false);} };
  useEffect(()=>{load();},[]);

  const openCreate = () => { setEditBook(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = b => { setEditBook(b); setForm({ title:b.title||'',author:b.author||'',isbn:b.isbn||'',genre:b.genre||'',description:b.description||'',cover_url:b.cover_url||'',publisher:b.publisher||'',published_year:b.published_year||'',total_copies:b.total_copies||1,shelf_location:b.shelf_location||'' }); setModalOpen(true); };

  const handleSave = async e => {
    e.preventDefault();
    if(!form.title||!form.author){toast.error('Title and Author required');return;}
    setSaving(true);
    try { editBook ? await booksApi.update(editBook.id,form) : await booksApi.create(form); toast.success(editBook?'Book updated':'Book added'); setModalOpen(false); load(); }
    catch(err){toast.error(err.message);} finally{setSaving(false);}
  };
  const handleDelete = async () => { try{await booksApi.delete(delTarget.id);toast.success('Book removed');setDelTarget(null);load();}catch(err){toast.error(err.message);} };

  const filtered = books.filter(b=>!search||b.title.toLowerCase().includes(search.toLowerCase())||b.author.toLowerCase().includes(search.toLowerCase()));
  const f = (key,type='text',extra={}) => ({ className:'form-input', type, value:form[key]||'', onChange:e=>setForm(p=>({...p,[key]:e.target.value})), ...extra });

  if(loading) return <Loader text="Loading books…"/>;

  return (
    <div className="animate-fade-in">
      <div className="section-header">
        <div><h1 style={{ fontFamily:'var(--font-display)',marginBottom:'.25rem' }}>Manage Books</h1><p style={{ color:'var(--text-muted)',fontSize:'.875rem' }}>{books.length} books</p></div>
        <button className="btn btn-primary" onClick={openCreate} style={{ display:'flex',alignItems:'center',gap:'.375rem' }}><Plus size={16}/>Add Book</button>
      </div>
      <div className="search-bar" style={{ marginBottom:'1.25rem',maxWidth:400 }}>
        <Search size={16}/><input className="form-input" style={{ paddingLeft:'2.5rem' }} placeholder="Search…" value={search} onChange={e=>setSearch(e.target.value)}/>
      </div>
      <div className="table-wrapper">
        <table>
          <thead><tr><th>Title / Author</th><th>Genre</th><th>Copies</th><th>Shelf</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            {filtered.map(b=>{const av=getAvailabilityInfo(b);return(
              <tr key={b.id}>
                <td><div style={{ fontWeight:500,color:'var(--text-primary)',fontSize:'.875rem' }}>{b.title}</div><div style={{ fontSize:'.78rem',color:'var(--text-muted)' }}>{b.author}</div></td>
                <td><span className="badge badge-muted">{b.genre||'—'}</span></td>
                <td><span style={{ color:'var(--text-primary)',fontWeight:500 }}>{b.available_copies}</span><span style={{ color:'var(--text-muted)',fontSize:'.8rem' }}> / {b.total_copies}</span></td>
                <td style={{ fontFamily:'monospace',fontSize:'.8rem',color:'var(--text-muted)' }}>{b.shelf_location||'—'}</td>
                <td><span className={`badge ${av.className}`}>{av.label}</span></td>
                <td><div style={{ display:'flex',gap:'.5rem' }}>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>openEdit(b)}><Pencil size={14}/></button>
                  <button className="btn btn-ghost btn-sm btn-icon" onClick={()=>setDelTarget(b)} style={{ color:'var(--accent-red)' }}><Trash2 size={14}/></button>
                </div></td>
              </tr>
            );})}
          </tbody>
        </table>
      </div>

      <Modal isOpen={modalOpen} onClose={()=>setModalOpen(false)} title={editBook?'Edit Book':'Add New Book'} size="lg">
        <form onSubmit={handleSave}>
          <div style={{ display:'grid',gridTemplateColumns:'1fr 1fr',gap:'1rem' }}>
            <div style={{ gridColumn:'1/-1' }} className="form-group"><label className="form-label">Title *</label><input {...f('title')} required placeholder="Book title"/></div>
            <div className="form-group"><label className="form-label">Author *</label><input {...f('author')} required placeholder="Author name"/></div>
            <div className="form-group"><label className="form-label">ISBN</label><input {...f('isbn')} placeholder="978-XXXXXXXXXX"/></div>
            <div className="form-group"><label className="form-label">Genre</label>
              <select className="form-input" value={form.genre} onChange={e=>setForm(p=>({...p,genre:e.target.value}))}>
                <option value="">Select genre</option>{GENRES.map(g=><option key={g} value={g}>{g}</option>)}
              </select>
            </div>
            <div className="form-group"><label className="form-label">Publisher</label><input {...f('publisher')}/></div>
            <div className="form-group"><label className="form-label">Published Year</label><input {...f('published_year','number',{min:1000,max:2099})}/></div>
            <div className="form-group"><label className="form-label">Total Copies</label><input {...f('total_copies','number',{min:1,max:999})}/></div>
            <div className="form-group"><label className="form-label">Shelf Location</label><input {...f('shelf_location')} placeholder="e.g. A-101"/></div>
            <div style={{ gridColumn:'1/-1' }} className="form-group"><label className="form-label">Cover URL</label><input {...f('cover_url','url')} placeholder="https://…"/></div>
            <div style={{ gridColumn:'1/-1' }} className="form-group"><label className="form-label">Description</label><textarea className="form-input" value={form.description} onChange={e=>setForm(p=>({...p,description:e.target.value}))} rows={3} placeholder="Brief description…"/></div>
          </div>
          <div style={{ display:'flex',gap:'.75rem',justifyContent:'flex-end',marginTop:'1.5rem' }}>
            <button type="button" onClick={()=>setModalOpen(false)} className="btn btn-secondary">Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={saving}>{saving?'Saving…':editBook?'Save Changes':'Add Book'}</button>
          </div>
        </form>
      </Modal>
      <ConfirmDialog isOpen={!!delTarget} onClose={()=>setDelTarget(null)} onConfirm={handleDelete} title="Remove Book" message={`Remove "${delTarget?.title}" from catalog?`} confirmLabel="Remove" danger/>
    </div>
  );
}
