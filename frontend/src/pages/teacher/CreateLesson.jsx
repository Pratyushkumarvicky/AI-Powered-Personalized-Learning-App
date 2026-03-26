import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const CreateLesson = () => {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ title: '', content: '', type: 'text', videoUrl: '', courseId: '', difficulty: 'beginner', duration: 0 });
  const [loading, setLoading] = useState(false);

  useEffect(() => { API.get('/teacher/courses').then(r => setCourses(r.data.data || [])).catch(() => {}); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault(); setLoading(true);
    try {
      await API.post('/teacher/lesson', form);
      toast.success('Lesson created! 🎉');
      setForm({ ...form, title: '', content: '', videoUrl: '' });
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold mb-6">Create Lesson</h1>
      <form onSubmit={handleSubmit} className="card space-y-5">
        <div><label className="block text-sm font-semibold mb-2">Course</label><select value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})} className="input-field" required><option value="">Select course</option>{courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}</select></div>
        <div><label className="block text-sm font-semibold mb-2">Title</label><input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" required /></div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="block text-sm font-semibold mb-2">Type</label><select value={form.type} onChange={e => setForm({...form, type: e.target.value})} className="input-field"><option value="text">Text</option><option value="video">Video</option><option value="mixed">Mixed</option></select></div>
          <div><label className="block text-sm font-semibold mb-2">Difficulty</label><select value={form.difficulty} onChange={e => setForm({...form, difficulty: e.target.value})} className="input-field"><option value="beginner">Beginner</option><option value="intermediate">Intermediate</option><option value="advanced">Advanced</option></select></div>
        </div>
        {(form.type === 'video' || form.type === 'mixed') && <div><label className="block text-sm font-semibold mb-2">Video URL</label><input type="url" value={form.videoUrl} onChange={e => setForm({...form, videoUrl: e.target.value})} className="input-field" placeholder="https://..." /></div>}
        <div><label className="block text-sm font-semibold mb-2">Content</label><textarea value={form.content} onChange={e => setForm({...form, content: e.target.value})} className="input-field min-h-[200px]" required /></div>
        <button type="submit" disabled={loading} className="btn-primary !py-3 disabled:opacity-60">{loading ? 'Creating...' : 'Create Lesson'}</button>
      </form>
    </div>
  );
};

export default CreateLesson;
