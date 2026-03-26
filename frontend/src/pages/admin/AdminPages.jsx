import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { FiUserPlus, FiSearch, FiTrash2, FiEdit2, FiUsers, FiBookOpen, FiDollarSign, FiVideo } from 'react-icons/fi';
import { motion } from 'framer-motion';

export const ManageUsers = () => {
  const [users, setUsers] = useState([]); const [total, setTotal] = useState(0); const [search, setSearch] = useState(''); const [roleFilter, setRoleFilter] = useState(''); const [page, setPage] = useState(1);
  const [showAdd, setShowAdd] = useState(false); const [addForm, setAddForm] = useState({ name: '', email: '', password: '', role: 'student' }); const [loading, setLoading] = useState(false);

  const load = async () => {
    try { const { data } = await API.get('/admin/users', { params: { search, role: roleFilter, page } }); setUsers(data.data.users||[]); setTotal(data.data.total||0); } catch {}
  };
  useEffect(() => { load(); }, [search, roleFilter, page]);

  const addUser = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      const endpoint = addForm.role === 'teacher' ? '/admin/add-teacher' : '/admin/add-student';
      await API.post(endpoint, addForm);
      toast.success(`${addForm.role} added!`); setShowAdd(false); setAddForm({ name:'', email:'', password:'', role:'student' }); load();
    } catch (err) { toast.error(err.response?.data?.message||'Failed'); }
    setLoading(false);
  };

  const remove = async (id, name) => {
    if (!confirm(`Deactivate ${name}?`)) return;
    try { await API.delete(`/admin/remove-user/${id}`); toast.success('User deactivated'); load(); } catch { toast.error('Failed'); }
  };

  return (
    <div className="animate-fade-in"><h1 className="text-3xl font-bold mb-6">Manage Users</h1>
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1"><FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]" /><input value={search} onChange={e=>setSearch(e.target.value)} className="input-field !pl-12" placeholder="Search users..." /></div>
        <select value={roleFilter} onChange={e=>setRoleFilter(e.target.value)} className="input-field !w-auto"><option value="">All Roles</option><option value="student">Students</option><option value="teacher">Teachers</option></select>
        <button onClick={()=>setShowAdd(true)} className="btn-primary flex items-center gap-2 !text-sm"><FiUserPlus /> Add User</button>
      </div>

      {showAdd&&(<div className="card mb-6"><h3 className="font-bold mb-4">Add New User</h3><form onSubmit={addUser} className="space-y-3">
        <div className="grid grid-cols-2 gap-3"><input type="text" value={addForm.name} onChange={e=>setAddForm({...addForm,name:e.target.value})} className="input-field" placeholder="Name" required /><input type="email" value={addForm.email} onChange={e=>setAddForm({...addForm,email:e.target.value})} className="input-field" placeholder="Email" required /></div>
        <div className="grid grid-cols-2 gap-3"><input type="password" value={addForm.password} onChange={e=>setAddForm({...addForm,password:e.target.value})} className="input-field" placeholder="Password (8+ chars)" required minLength={8} /><select value={addForm.role} onChange={e=>setAddForm({...addForm,role:e.target.value})} className="input-field"><option value="student">Student</option><option value="teacher">Teacher</option></select></div>
        <div className="flex gap-2"><button type="submit" disabled={loading} className="btn-primary !text-sm disabled:opacity-60">{loading?'Adding...':'Add'}</button><button type="button" onClick={()=>setShowAdd(false)} className="btn-secondary !text-sm">Cancel</button></div>
      </form></div>)}

      <div className="card overflow-x-auto"><table className="w-full text-sm"><thead><tr className="border-b border-[var(--color-border)] dark:border-[var(--color-border-dark)]"><th className="text-left py-3 px-2 font-semibold">Name</th><th className="text-left py-3 px-2 font-semibold">Email</th><th className="text-left py-3 px-2 font-semibold">ID</th><th className="text-left py-3 px-2 font-semibold">Role</th><th className="text-left py-3 px-2 font-semibold">Status</th><th className="py-3 px-2"></th></tr></thead>
        <tbody>{users.map(u=>(
          <tr key={u._id} className="border-b border-[var(--color-border)] dark:border-[var(--color-border-dark)] last:border-0">
            <td className="py-2.5 px-2 font-medium">{u.name}</td><td className="py-2.5 px-2">{u.email}</td><td className="py-2.5 px-2 font-mono text-xs">{u.uniqueUserID}</td><td className="py-2.5 px-2"><span className="badge badge-rare text-xs capitalize">{u.role}</span></td><td className="py-2.5 px-2"><span className={`badge text-xs ${u.isActive?'badge-common':'bg-red-100 text-red-700'}`}>{u.isActive?'Active':'Inactive'}</span></td>
            <td className="py-2.5 px-2">{u.role!=='admin'&&<button onClick={()=>remove(u._id,u.name)} className="p-1.5 rounded hover:bg-red-50 text-red-500"><FiTrash2 size={14}/></button>}</td>
          </tr>
        ))}</tbody>
      </table>
      <p className="text-xs text-[var(--color-text-secondary)] mt-3">{total} total users</p></div>
    </div>
  );
};

export const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [showAdd, setShowAdd] = useState(false);
  const [editingId, setEditingId] = useState(null);
  
  const initialForm = { title: '', description: '', category: '', price: 0, isFree: false, difficulty: 'beginner', thumbnail: '', thumbnailFile: null, youtubeVideos: [] };
  const [form, setForm] = useState(initialForm);
  const [editForm, setEditForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);

  const normalizeVideos = (videos) => {
    if (!Array.isArray(videos)) return [];
    return videos.map((v, idx) => ({
      order: typeof v.order === 'number' ? v.order : (idx + 1),
      title: v.title || '',
      description: v.description || '',
      youtubeUrl: v.youtubeUrl ?? v.url ?? '',
      localUrl: v.localUrl ?? ''
    })).sort((a, b) => (a.order || 0) - (b.order || 0));
  };

  const validateVideos = (videos) => {
    if (!Array.isArray(videos)) return 'Videos must be an array';
    if (videos.length === 0) return null;

    for (let i = 0; i < videos.length; i++) {
      const v = videos[i];
      if (!v.title?.trim()) return `Video title is required (row ${i + 1})`;
      if (!v.description?.trim()) return `Video description is required (row ${i + 1})`;
      const hasYoutube = !!v.youtubeUrl?.trim();
      const hasLocal = !!v.localUrl?.trim();
      if (!hasYoutube && !hasLocal) return `Add YouTube or Local link (row ${i + 1})`;
      if (!Number.isFinite(Number(v.order)) || Number(v.order) < 1) return `Sequence order must be >= 1 (row ${i + 1})`;
    }

    const orders = videos.map(v => Number(v.order));
    const set = new Set(orders);
    if (set.size !== orders.length) return 'Video sequence order must be unique (no duplicates)';
    const sorted = [...orders].sort((a, b) => a - b);
    for (let i = 0; i < sorted.length; i++) {
      if (sorted[i] !== i + 1) return 'Video sequence must follow 1,2,3... without gaps';
    }
    return null;
  };

  const load = async () => {
    try { const { data } = await API.get('/admin/courses'); setCourses(data.data || []); } catch {}
  };
  useEffect(() => { load(); }, []);

  const handleAction = async (e, isEdit = false) => {
    e.preventDefault(); setLoading(true);
    try {
      const activeForm = isEdit ? editForm : form;

      const normalizedVideos = normalizeVideos(activeForm.youtubeVideos || []);
      const err = validateVideos(normalizedVideos);
      if (err) {
        toast.error(err);
        setLoading(false);
        return;
      }

      const formData = new FormData();
      Object.keys(activeForm).forEach(key => {
        if (key === 'thumbnailFile' && activeForm[key]) {
          formData.append('thumbnail', activeForm[key]);
        } else if (key === 'youtubeVideos') {
          formData.append('youtubeVideos', JSON.stringify(normalizedVideos));
        } else if (key !== 'thumbnailFile' && activeForm[key] !== null) {
          formData.append(key, activeForm[key]);
        }
      });

      if (isEdit) {
        await API.put(`/admin/course/${editingId}`, formData);
        toast.success('Course updated successfully!');
        setEditingId(null);
      } else {
        await API.post('/admin/add-course', formData);
        toast.success('Course created!');
        setShowAdd(false);
        setForm(initialForm);
      }
      load();
    } catch (err) { toast.error(err.response?.data?.message || 'Action failed'); }
    setLoading(false);
  };

  const remove = async (id) => {
    if (!confirm('Are you sure you want to unpublish and delete this course?')) return;
    try { await API.delete(`/admin/remove-course/${id}`); toast.success('Course deleted'); load(); } catch { toast.error('Failed'); }
  };

  const openEdit = (c) => {
    setEditForm({
      title: c.title,
      description: c.description,
      category: c.category,
      price: c.price,
      isFree: c.isFree,
      difficulty: c.difficulty,
      thumbnail: c.thumbnail || '',
      youtubeVideos: normalizeVideos(c.youtubeVideos || []),
      thumbnailFile: null
    });
    setEditingId(c._id);
  };

  return (
    <div className="animate-fade-in space-y-8 relative">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Manage Courses</h1>
          <p className="text-[var(--text-muted)] mt-1">Create, review, and organize learning paths</p>
        </div>
        <button onClick={() => setShowAdd(!showAdd)} className="btn-primary flex items-center gap-2 !text-sm whitespace-nowrap">
          {showAdd ? 'Cancel Creation' : '+ Add New Course'}
        </button>
      </div>

      {showAdd && (
        <motion.form initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} onSubmit={(e) => handleAction(e, false)} className="card space-y-4 mb-8 border border-indigo-500/30 shadow-lg shadow-indigo-500/5">
          <input type="text" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} className="input-field w-full text-lg font-semibold" placeholder="Course Title (e.g., Advanced System Design)" required />
          <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} className="input-field min-h-[100px] w-full line-clamp-3" placeholder="Detailed course description..." required />
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">Image Upload</label>
              <input type="file" accept="image/*" onChange={e => setForm({ ...form, thumbnailFile: e.target.files[0] })} className="input-field w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100 dark:file:bg-indigo-900/30 dark:file:text-indigo-400" />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">OR Image URL Link</label>
              <input type="url" value={form.thumbnail} onChange={e => setForm({ ...form, thumbnail: e.target.value, thumbnailFile: null })} className="input-field w-full" placeholder="e.g., https://unsplash.com/..." disabled={!!form.thumbnailFile} />
            </div>
          </div>
          
          <div className="space-y-3">
            <div className="flex items-center justify-between">
               <label className="text-xs font-bold text-red-500 uppercase flex items-center gap-1"><FiVideo /> Curriculum Videos</label>
               <button type="button" onClick={() => setForm({...form, youtubeVideos: [...normalizeVideos(form.youtubeVideos || []), { order: (form.youtubeVideos?.length || 0) + 1, title: '', description: '', youtubeUrl: '', localUrl: '' }]})} className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded font-bold hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400">
                 + Add Video
               </button>
            </div>
            {(form.youtubeVideos || []).map((video, idx) => (
              <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
                 <input type="url" value={video.youtubeUrl ?? video.url ?? ''} onChange={e => { const newVids = [...form.youtubeVideos]; newVids[idx].youtubeUrl = e.target.value; delete newVids[idx].url; setForm({...form, youtubeVideos: newVids})}} className="input-field w-full" placeholder="YouTube Video Link (Optional)" />
                 <input type="url" value={video.localUrl || ''} onChange={e => { const newVids = [...form.youtubeVideos]; newVids[idx].localUrl = e.target.value; setForm({...form, youtubeVideos: newVids})}} className="input-field w-full" placeholder="Local Video Link (Optional)" />
                 <div className="flex gap-2">
                   <input type="number" value={video.order ?? ''} onChange={e => { const newVids = [...form.youtubeVideos]; newVids[idx].order = e.target.value === '' ? '' : Number(e.target.value); setForm({...form, youtubeVideos: newVids})}} className="input-field w-full" placeholder="Sequence Order" min="1" required />
                   <button type="button" onClick={() => { const newVids = form.youtubeVideos.filter((_, i) => i !== idx); setForm({...form, youtubeVideos: newVids})}} className="p-3 text-red-500 hover:bg-red-50 rounded-lg dark:hover:bg-red-900/30" title="Remove Video">
                     <FiTrash2 size={16} />
                   </button>
                 </div>
                 <div className="space-y-2">
                   <input type="text" value={video.title} onChange={e => { const newVids = [...form.youtubeVideos]; newVids[idx].title = e.target.value; setForm({...form, youtubeVideos: newVids})}} className="input-field w-full" placeholder="Video Title" required />
                   <textarea value={video.description || ''} onChange={e => { const newVids = [...form.youtubeVideos]; newVids[idx].description = e.target.value; setForm({...form, youtubeVideos: newVids})}} className="input-field w-full min-h-[44px]" placeholder="Video Description" required />
                 </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="text" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} className="input-field" placeholder="Category (e.g., Engineering)" required />
            <select value={form.difficulty} onChange={e => setForm({ ...form, difficulty: e.target.value })} className="input-field">
              <option value="beginner">Beginner Level</option>
              <option value="intermediate">Intermediate Level</option>
              <option value="advanced">Advanced Level</option>
            </select>
            <div className="flex items-center gap-3">
              <input type="number" value={form.price} onChange={e => setForm({ ...form, price: parseFloat(e.target.value) })} disabled={form.isFree} className="input-field w-full disabled:opacity-50" placeholder="Price (₹)" min="0" />
              <label className="flex items-center gap-2 text-sm font-semibold cursor-pointer whitespace-nowrap bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-lg">
                <input type="checkbox" className="w-4 h-4 text-indigo-600 rounded" checked={form.isFree} onChange={e => setForm({ ...form, isFree: e.target.checked, price: e.target.checked ? 0 : form.price })} />
                Free
              </label>
            </div>
          </div>
          <div className="pt-2 border-t border-[var(--border-color)]">
            <button type="submit" disabled={loading} className="btn-primary w-full md:w-auto px-8 disabled:opacity-60">{loading ? 'Processing...' : 'Publish Course'}</button>
          </div>
        </motion.form>
      )}

      {courses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {courses.map((c, i) => {
            const fallbackImages = [
              'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
              'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
              'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
              'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
              'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80'
            ];
            const imgSrc = c.thumbnail || fallbackImages[i % fallbackImages.length];
            return (
            <motion.div key={c._id} initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.05 }} className="bg-[var(--bg-card)] rounded-2xl overflow-hidden border border-[var(--border-color)] shadow-sm hover:shadow-xl hover:border-indigo-500/50 transition-all duration-300 group flex flex-col h-full">
              
              <div className="h-44 relative overflow-hidden bg-gray-900 group">
                <img src={imgSrc} alt={c.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
                <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60"></div>
                
                <div className="absolute top-3 right-3">
                  <span className={`px-3 py-1 font-bold rounded-lg text-sm shadow-sm backdrop-blur-md border ${c.isFree ? 'bg-green-500/90 border-green-400 text-white' : 'bg-indigo-600/90 border-indigo-500 text-white flex items-center gap-1'}`}>
                    {c.isFree ? 'FREE' : <><FiDollarSign size={14} />{c.price}</>}
                  </span>
                </div>
                
                <div className="absolute bottom-3 left-3 flex flex-wrap gap-2 text-white">
                  <span className="px-2.5 py-1 text-[10px] font-bold rounded bg-black/50 backdrop-blur-md border border-white/20 uppercase tracking-widest">{c.category || 'General'}</span>
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded backdrop-blur-md border ${c.difficulty === 'advanced' ? 'bg-rose-500/80 border-rose-400' : c.difficulty === 'intermediate' ? 'bg-amber-500/80 border-amber-400' : 'bg-emerald-500/80 border-emerald-400'} uppercase tracking-widest`}>{c.difficulty}</span>
                </div>
              </div>

              <div className="p-5 flex flex-col flex-1">
                <h3 className="text-lg font-extrabold mb-2 line-clamp-2 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">{c.title}</h3>
                <p className="font-mono text-[11px] text-[var(--color-text-secondary)] mb-4 bg-gray-100 dark:bg-gray-800 w-max px-2 py-1 rounded border border-gray-200 dark:border-gray-700 shadow-inner">Code: {c.courseCode}</p>

                <div className="mt-auto pt-4 border-t border-[var(--border-color)] flex items-center justify-between">
                  <div className="flex gap-4 text-xs text-[var(--color-text-secondary)] font-bold uppercase tracking-wider items-center">
                    <span className="flex items-center gap-1.5" title="Enrolled Students"><FiUsers size={14} className="text-indigo-500" /> {c.enrolledStudents?.length || 0}</span>
                    <span className="flex items-center gap-1.5" title="Lessons"><FiBookOpen size={14} className="text-purple-500" /> {c.lessons?.length || 0}</span>
                    {c.youtubeVideos && c.youtubeVideos.length > 0 && (
                      <span className="flex items-center gap-1 text-red-500" title={`${c.youtubeVideos.length} Curriculum Videos`}>
                        <FiVideo size={14} /> {c.youtubeVideos.length}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 translate-x-4 group-hover:translate-x-0">
                    <button onClick={() => openEdit(c)} className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-600 hover:text-white flex items-center justify-center transition-colors shadow-sm" title="Edit Course">
                      <FiEdit2 size={14} />
                    </button>
                    <button onClick={() => remove(c._id)} className="w-8 h-8 rounded-full bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 hover:bg-red-600 hover:text-white flex items-center justify-center transition-colors shadow-sm" title="Delete Course">
                      <FiTrash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
            );
          })}
        </div>
      ) : (
        <div className="card text-center py-20 border-dashed border-2 border-gray-300 dark:border-gray-700 bg-transparent">
          <p className="text-6xl mb-4 opacity-50">🧭</p>
          <p className="text-xl font-bold text-[var(--text-primary)]">No Courses Found</p>
          <p className="text-[var(--text-muted)] mt-2">Start your curriculum by adding the first course.</p>
          <button onClick={() => setShowAdd(true)} className="btn-primary mt-6 mt-4">+ Add First Course</button>
        </div>
      )}

      {/* Edit Modal Overlay */}
      {editingId && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="bg-[var(--bg-primary)] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-[var(--border-color)]">
            <div className="p-6 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-card)]">
              <h2 className="text-2xl font-bold">Edit Course</h2>
              <button onClick={() => setEditingId(null)} className="text-[var(--color-text-secondary)] hover:text-red-500 font-bold p-2 text-xl">&times;</button>
            </div>
            
            <form onSubmit={(e) => handleAction(e, true)} className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div>
                <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">Course Title</label>
                <input type="text" value={editForm.title} onChange={e => setEditForm({ ...editForm, title: e.target.value })} className="input-field w-full font-semibold" required />
              </div>
              
              <div>
                <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">Description</label>
                <textarea value={editForm.description} onChange={e => setEditForm({ ...editForm, description: e.target.value })} className="input-field min-h-[100px] w-full" required />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-[var(--bg-card)] p-4 rounded-xl border border-[var(--border-color)]">
                <div>
                  <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">Replace Image (Upload File)</label>
                  <input type="file" accept="image/*" onChange={e => setEditForm({ ...editForm, thumbnailFile: e.target.files[0] })} className="input-field w-full text-sm file:mr-4 file:py-1 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100" />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">OR Image URL Link</label>
                  <input type="url" value={editForm.thumbnail} onChange={e => setEditForm({ ...editForm, thumbnail: e.target.value, thumbnailFile: null })} className="input-field w-full" disabled={!!editForm.thumbnailFile} />
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                   <label className="text-xs font-bold text-red-500 uppercase flex items-center gap-1"><FiVideo /> Curriculum Videos</label>
                   <button type="button" onClick={() => setEditForm({...editForm, youtubeVideos: [...normalizeVideos(editForm.youtubeVideos || []), { order: (editForm.youtubeVideos?.length || 0) + 1, title: '', description: '', youtubeUrl: '', localUrl: '' }]})} className="text-xs bg-red-50 text-red-600 px-2 py-1 rounded font-bold hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400">
                     + Add Video
                   </button>
                </div>
                {(editForm.youtubeVideos || []).map((video, idx) => (
                  <div key={idx} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
                     <input type="url" value={video.youtubeUrl ?? video.url ?? ''} onChange={e => { const newVids = [...editForm.youtubeVideos]; newVids[idx].youtubeUrl = e.target.value; delete newVids[idx].url; setEditForm({...editForm, youtubeVideos: newVids})}} className="input-field w-full" placeholder="YouTube Video Link (Optional)" />
                     <input type="url" value={video.localUrl || ''} onChange={e => { const newVids = [...editForm.youtubeVideos]; newVids[idx].localUrl = e.target.value; setEditForm({...editForm, youtubeVideos: newVids})}} className="input-field w-full" placeholder="Local Video Link (Optional)" />
                     <div className="flex gap-2">
                       <input type="number" value={video.order ?? ''} onChange={e => { const newVids = [...editForm.youtubeVideos]; newVids[idx].order = e.target.value === '' ? '' : Number(e.target.value); setEditForm({...editForm, youtubeVideos: newVids})}} className="input-field w-full" placeholder="Sequence Order" min="1" required />
                       <button type="button" onClick={() => { const newVids = editForm.youtubeVideos.filter((_, i) => i !== idx); setEditForm({...editForm, youtubeVideos: newVids})}} className="p-3 text-red-500 hover:bg-red-50 rounded-lg dark:hover:bg-red-900/30" title="Remove Video">
                         <FiTrash2 size={16} />
                       </button>
                     </div>
                     <div className="space-y-2">
                       <input type="text" value={video.title} onChange={e => { const newVids = [...editForm.youtubeVideos]; newVids[idx].title = e.target.value; setEditForm({...editForm, youtubeVideos: newVids})}} className="input-field w-full" placeholder="Video Title" required />
                       <textarea value={video.description || ''} onChange={e => { const newVids = [...editForm.youtubeVideos]; newVids[idx].description = e.target.value; setEditForm({...editForm, youtubeVideos: newVids})}} className="input-field w-full min-h-[44px]" placeholder="Video Description" required />
                     </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">Category</label>
                  <input type="text" value={editForm.category} onChange={e => setEditForm({ ...editForm, category: e.target.value })} className="input-field w-full" required />
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">Difficulty</label>
                  <select value={editForm.difficulty} onChange={e => setEditForm({ ...editForm, difficulty: e.target.value })} className="input-field w-full">
                    <option value="beginner">Beginner Level</option>
                    <option value="intermediate">Intermediate Level</option>
                    <option value="advanced">Advanced Level</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold mb-1 text-[var(--color-text-secondary)] uppercase">Pricing & Access</label>
                  <div className="flex items-center gap-2">
                    <input type="number" value={editForm.price} onChange={e => setEditForm({ ...editForm, price: parseFloat(e.target.value) })} disabled={editForm.isFree} className="input-field w-full disabled:opacity-50" min="0" />
                    <label className="flex flex-col items-center justify-center p-2 rounded-lg bg-[var(--bg-card)] border border-[var(--border-color)] cursor-pointer text-xs font-bold">
                      <input type="checkbox" className="mb-1 text-indigo-600 rounded" checked={editForm.isFree} onChange={e => setEditForm({ ...editForm, isFree: e.target.checked, price: e.target.checked ? 0 : editForm.price })} />
                      FREE
                    </label>
                  </div>
                </div>
              </div>
              
              <div className="pt-6 border-t border-[var(--border-color)] flex justify-end gap-3">
                <button type="button" onClick={() => setEditingId(null)} className="btn-secondary px-6">Cancel</button>
                <button type="submit" disabled={loading} className="btn-primary px-8 disabled:opacity-60">{loading ? 'Saving...' : 'Save Changes'}</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export const AssignTeachers = () => {
  const [teachers, setTeachers] = useState([]); const [courses, setCourses] = useState([]); const [form, setForm] = useState({ teacherId:'', courseId:'' }); const [loading, setLoading] = useState(false);
  useEffect(() => { API.get('/admin/users',{params:{role:'teacher'}}).then(r=>setTeachers(r.data.data.users||[])).catch(()=>{}); API.get('/admin/courses').then(r=>setCourses(r.data.data||[])).catch(()=>{}); }, []);
  const assign = async (e) => { e.preventDefault(); setLoading(true); try { await API.put('/admin/assign-teacher', form); toast.success('Teacher assigned!'); } catch(err) { toast.error(err.response?.data?.message||'Failed'); } setLoading(false); };
  return (
    <div className="max-w-xl mx-auto animate-fade-in"><h1 className="text-3xl font-bold mb-6">Assign Teachers</h1>
      <form onSubmit={assign} className="card space-y-4">
        <div><label className="block text-sm font-semibold mb-2">Teacher</label><select value={form.teacherId} onChange={e=>setForm({...form,teacherId:e.target.value})} className="input-field" required><option value="">Select Teacher</option>{teachers.map(t=><option key={t._id} value={t._id}>{t.name} ({t.email})</option>)}</select></div>
        <div><label className="block text-sm font-semibold mb-2">Course</label><select value={form.courseId} onChange={e=>setForm({...form,courseId:e.target.value})} className="input-field" required><option value="">Select Course</option>{courses.map(c=><option key={c._id} value={c._id}>{c.title} ({c.courseCode})</option>)}</select></div>
        <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">{loading?'Assigning...':'Assign Teacher'}</button>
      </form>
    </div>
  );
};

export const AdminAnalytics = () => {
  return <div className="animate-fade-in"><h1 className="text-3xl font-bold mb-6">Advanced Analytics</h1><p className="text-[var(--color-text-secondary)]">Analytics data is shown on the main dashboard.</p></div>;
};
