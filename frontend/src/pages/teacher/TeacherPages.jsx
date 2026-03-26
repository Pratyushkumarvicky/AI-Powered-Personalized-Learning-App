import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';

import { FiVideo, FiTrash2 } from 'react-icons/fi';

export const ManageCourses = () => {
  const [courses, setCourses] = useState([]); const [loading, setLoading] = useState(true);
  const [editingCourse, setEditingCourse] = useState(null);
  const [videoForm, setVideoForm] = useState([]);
  const [saving, setSaving] = useState(false);

  const load = () => { API.get('/teacher/courses').then(r => setCourses(r.data.data||[])).catch(()=>{}).finally(()=>setLoading(false)); };
  useEffect(() => { load(); }, []);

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

  const openVideoEditor = (course) => {
    setEditingCourse(course);
    setVideoForm(normalizeVideos(course.youtubeVideos || []));
  };

  const saveVideos = async () => {
    const normalized = normalizeVideos(videoForm);
    const err = validateVideos(normalized);
    if (err) {
      toast.error(err);
      return;
    }

    setSaving(true);
    try {
      await API.put(`/teacher/course/${editingCourse._id}/videos`, { youtubeVideos: normalized });
      toast.success('Course videos updated successfully!');
      setEditingCourse(null);
      load();
    } catch { toast.error('Failed to update videos'); }
    setSaving(false);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;
  return (
    <div className="animate-fade-in"><h1 className="text-3xl font-bold mb-6">My Courses</h1>
      {courses.length>0?(courses.map(c=><div key={c._id} className="card mb-4 flex items-center justify-between">
        <div>
           <h3 className="font-bold text-lg">{c.title}</h3>
           <p className="text-sm text-[var(--color-text-secondary)]">Code: {c.courseCode} · {c.enrolledStudents?.length||0} students · {c.youtubeVideos?.length || 0} Videos</p>
        </div>
        <button onClick={() => openVideoEditor(c)} className="btn-secondary !text-sm flex items-center gap-2"><FiVideo size={14} /> Manage Videos</button>
      </div>))
      :(<div className="card text-center py-12"><p className="font-bold">No courses assigned</p></div>)}

      {editingCourse && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[var(--bg-primary)] rounded-3xl w-full max-w-2xl overflow-hidden shadow-2xl border border-[var(--border-color)]">
             <div className="p-6 border-b border-[var(--border-color)] flex justify-between items-center bg-[var(--bg-card)]">
               <h2 className="text-2xl font-bold">Manage Videos: {editingCourse.title}</h2>
               <button onClick={() => setEditingCourse(null)} className="text-[var(--color-text-secondary)] hover:text-red-500 font-bold p-2 text-xl">&times;</button>
             </div>
             <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-2">
                   <p className="text-sm text-[var(--color-text-secondary)]">Add video links for your course. Sequence must be 1,2,3... without duplicates.</p>
                   <button onClick={() => setVideoForm([...normalizeVideos(videoForm), { order: (videoForm?.length || 0) + 1, title: '', description: '', youtubeUrl: '', localUrl: '' }])} className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded font-bold hover:bg-red-100 dark:bg-red-900/30 dark:text-red-400">+ Add Video</button>
                </div>
                {videoForm.length === 0 && <p className="text-center italic text-[var(--color-text-muted)] py-4">No videos attached yet.</p>}
                {videoForm.map((v, i) => (
                  <div key={i} className="grid grid-cols-1 md:grid-cols-4 gap-3 items-start">
                     <input type="url" value={v.youtubeUrl ?? v.url ?? ''} onChange={e => {const n=[...videoForm]; n[i].youtubeUrl=e.target.value; delete n[i].url; setVideoForm(n)}} className="input-field w-full" placeholder="YouTube Video Link (Optional)" />
                     <input type="url" value={v.localUrl || ''} onChange={e => {const n=[...videoForm]; n[i].localUrl=e.target.value; setVideoForm(n)}} className="input-field w-full" placeholder="Local Video Link (Optional)" />
                     <div className="flex gap-2">
                       <input type="number" value={v.order ?? ''} onChange={e => {const n=[...videoForm]; n[i].order = e.target.value === '' ? '' : Number(e.target.value); setVideoForm(n)}} className="input-field w-full" placeholder="Sequence Order" min="1" required />
                       <button onClick={() => setVideoForm(videoForm.filter((_, idx) => idx !== i))} className="p-3 text-red-500 hover:bg-red-50 rounded-lg dark:hover:bg-red-900/30" title="Remove Video"><FiTrash2 size={16} /></button>
                     </div>
                     <div className="space-y-2">
                       <input type="text" value={v.title} onChange={e => {const n=[...videoForm]; n[i].title=e.target.value; setVideoForm(n)}} className="input-field w-full" placeholder="Video Title" required />
                       <textarea value={v.description || ''} onChange={e => {const n=[...videoForm]; n[i].description=e.target.value; setVideoForm(n)}} className="input-field w-full min-h-[44px]" placeholder="Video Description" required />
                     </div>
                  </div>
                ))}
             </div>
             <div className="p-6 border-t border-[var(--border-color)] bg-[var(--bg-card)] flex justify-end gap-3">
               <button onClick={() => setEditingCourse(null)} className="btn-secondary">Cancel</button>
               <button onClick={saveVideos} disabled={saving} className="btn-primary">{saving?'Saving...':'Save Videos'}</button>
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

export const StudentAnalytics = () => {
  const [courses, setCourses] = useState([]); const [selected, setSelected] = useState(''); const [data, setData] = useState(null);
  useEffect(() => { API.get('/teacher/courses').then(r => setCourses(r.data.data||[])).catch(()=>{}); }, []);
  const load = async (id) => { setSelected(id); try { const{data:r}=await API.get(`/teacher/student-analytics/${id}`); setData(r.data); } catch{} };
  return (
    <div className="animate-fade-in"><h1 className="text-3xl font-bold mb-6">Student Analytics</h1>
      <select value={selected} onChange={e=>load(e.target.value)} className="input-field mb-6 max-w-md"><option value="">Select Course</option>{courses.map(c=><option key={c._id} value={c._id}>{c.title}</option>)}</select>
      {data&&(<div className="space-y-4"><div className="grid grid-cols-2 gap-4"><div className="card text-center"><p className="text-sm text-[var(--color-text-secondary)]">Students</p><p className="text-3xl font-bold">{data.totalStudents}</p></div><div className="card text-center"><p className="text-sm text-[var(--color-text-secondary)]">Avg Score</p><p className="text-3xl font-bold">{data.averageQuizScore}%</p></div></div>
        {data.enrollments?.map((e,i)=><div key={i} className="card !p-3 flex items-center justify-between"><span className="font-medium text-sm">{e.student?.name} ({e.student?.email})</span><span className="badge badge-rare text-xs">{e.student?.uniqueUserID}</span></div>)}
      </div>)}
    </div>
  );
};

export const TeacherLiveClass = () => {
  const [courses, setCourses] = useState([]); const [form, setForm] = useState({ title: '', courseId: '', scheduledAt: '', duration: 60 }); const [classes, setClasses] = useState([]); const [loading, setLoading] = useState(false);
  useEffect(() => { API.get('/teacher/courses').then(r=>setCourses(r.data.data||[])).catch(()=>{}); API.get('/teacher/live-classes').then(r=>setClasses(r.data.data||[])).catch(()=>{}); }, []);
  const create = async (e) => { e.preventDefault(); setLoading(true); try { await API.post('/teacher/live-class', form); toast.success('Live class scheduled!'); setForm({...form,title:'',scheduledAt:''}); const{data}=await API.get('/teacher/live-classes'); setClasses(data.data||[]); } catch(err) { toast.error(err.response?.data?.message||'Failed'); } setLoading(false); };
  const start = async (id) => { try { const{data}=await API.put(`/teacher/live-class/${id}/start`); window.open(data.data.joinUrl,'_blank'); } catch { toast.error('Failed to start'); } };
  return (
    <div className="animate-fade-in"><h1 className="text-3xl font-bold mb-6">Live Classes</h1>
      <form onSubmit={create} className="card space-y-4 mb-6">
        <div><label className="block text-sm font-semibold mb-2">Course</label><select value={form.courseId} onChange={e=>setForm({...form,courseId:e.target.value})} className="input-field" required><option value="">Select</option>{courses.map(c=><option key={c._id} value={c._id}>{c.title}</option>)}</select></div>
        <div><label className="block text-sm font-semibold mb-2">Title</label><input type="text" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className="input-field" required /></div>
        <div className="grid grid-cols-2 gap-4"><div><label className="block text-sm font-semibold mb-2">Schedule</label><input type="datetime-local" value={form.scheduledAt} onChange={e=>setForm({...form,scheduledAt:e.target.value})} className="input-field" required /></div><div><label className="block text-sm font-semibold mb-2">Duration (min)</label><input type="number" value={form.duration} onChange={e=>setForm({...form,duration:parseInt(e.target.value)})} className="input-field" /></div></div>
        <button type="submit" disabled={loading} className="btn-primary disabled:opacity-60">{loading?'Creating...':'Schedule Class'}</button>
      </form>
      {classes.map(c=><div key={c._id} className="card !p-4 mb-3 flex items-center justify-between"><div><p className="font-bold">{c.title}</p><p className="text-xs text-[var(--color-text-secondary)]">{new Date(c.scheduledAt).toLocaleString()} · {c.status}</p></div>
        {c.status==='scheduled'&&<button onClick={()=>start(c._id)} className="btn-primary !py-2 !text-sm">Start Class</button>}
        {c.status==='live'&&<span className="badge bg-green-100 text-green-700">🔴 LIVE</span>}
      </div>)}
    </div>
  );
};
