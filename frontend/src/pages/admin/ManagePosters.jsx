import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { FiPlus, FiEdit2, FiTrash2, FiEye, FiEyeOff, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';

const ManagePosters = () => {
  const [posters, setPosters] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPoster, setEditingPoster] = useState(null);
  const [formData, setFormData] = useState({
    title: '', description: '', redirectUrl: '', priority: 0,
    isActive: true, startDate: '', endDate: ''
  });
  const [file, setFile] = useState(null);

  useEffect(() => { fetchPosters(); }, []);

  const fetchPosters = async () => {
    try {
      const { data } = await API.get('/posters');
      setPosters(data.data);
    } catch { toast.error('Failed to load posters'); }
    finally { setLoading(false); }
  };

  const handleOpenModal = (poster = null) => {
    if (poster) {
      setEditingPoster(poster);
      setFormData({
        title: poster.title, description: poster.description || '',
        redirectUrl: poster.redirectUrl || '', priority: poster.priority,
        isActive: poster.isActive,
        startDate: poster.startDate ? new Date(poster.startDate).toISOString().slice(0,16) : '',
        endDate: poster.endDate ? new Date(poster.endDate).toISOString().slice(0,16) : ''
      });
    } else {
      setEditingPoster(null);
      setFormData({ title: '', description: '', redirectUrl: '', priority: 0, isActive: true, startDate: '', endDate: '' });
    }
    setFile(null);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const data = new FormData();
    Object.keys(formData).forEach(key => {
      if (formData[key] !== '') data.append(key, formData[key]);
    });
    if (file) data.append('thumbnail', file);

    try {
      if (editingPoster) {
        await API.put(`/posters/${editingPoster._id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Poster updated');
      } else {
        await API.post('/posters', data, { headers: { 'Content-Type': 'multipart/form-data' } });
        toast.success('Poster created');
      }
      setShowModal(false);
      fetchPosters();
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving poster'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this poster?')) return;
    try {
      await API.delete(`/posters/${id}`);
      toast.success('Poster deleted');
      fetchPosters();
    } catch { toast.error('Error deleting poster'); }
  };

  const toggleStatus = async (id, currentStatus) => {
    try {
      await API.put(`/posters/${id}`, { isActive: !currentStatus });
      toast.success(currentStatus ? 'Poster deactivated' : 'Poster activated');
      fetchPosters();
    } catch { toast.error('Error updating status'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-[var(--bg-card)] p-6 rounded-2xl border border-[var(--border-color)]">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Poster Presentation Management</h1>
          <p className="text-[var(--text-muted)] mt-1">Manage interactive 3D posters for student dashboards.</p>
        </div>
        <button onClick={() => handleOpenModal()} className="btn-primary flex items-center gap-2">
          <FiPlus /> New Poster
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? <p>Loading...</p> : posters.map(poster => (
          <div key={poster._id} className="bg-[var(--bg-card)] border border-[var(--border-color)] rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all group">
            <div className="h-40 bg-gray-200 relative overflow-hidden group-hover:scale-105 transition-transform duration-500">
              <img src={poster.image} alt={poster.title} className="w-full h-full object-cover" />
              <div className={`absolute top-3 right-3 px-2 py-1 text-xs font-bold rounded-full ${poster.isActive ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                {poster.isActive ? 'Active' : 'Hidden'}
              </div>
            </div>
            
            <div className="p-5">
              <h3 className="font-bold text-lg text-[var(--text-primary)] truncate">{poster.title}</h3>
              <p className="text-sm text-[var(--text-muted)] line-clamp-2 mt-1">{poster.description || 'No description'}</p>
              
              <div className="flex justify-between mt-4 mb-4 text-xs">
                <div className="bg-indigo-500/10 text-indigo-400 px-2 py-1 rounded">Priority: {poster.priority}</div>
                <div className="bg-emerald-500/10 text-emerald-400 px-2 py-1 rounded">Clicks: {poster.clicks} / Views: {poster.views}</div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-[var(--border-color)]">
                <button onClick={() => toggleStatus(poster._id, poster.isActive)} className="flex-1 btn-outline-primary py-1.5 text-sm flex justify-center items-center gap-1 hover:bg-indigo-50 dark:hover:bg-indigo-900/20">
                  {poster.isActive ? <FiEyeOff size={14} /> : <FiEye size={14} />}
                </button>
                <button onClick={() => handleOpenModal(poster)} className="flex-1 btn-outline-primary py-1.5 text-sm flex justify-center items-center gap-1 hover:bg-emerald-50 text-emerald-600 border-emerald-200">
                  <FiEdit2 size={14} />
                </button>
                <button onClick={() => handleDelete(poster._id)} className="flex-1 btn-outline-primary py-1.5 text-sm flex justify-center items-center gap-1 hover:bg-red-50 text-red-600 border-red-200">
                  <FiTrash2 size={14} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[var(--bg-card)] rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto border border-[var(--border-color)] shadow-2xl">
            <div className="p-6 border-b border-[var(--border-color)]">
              <h2 className="text-xl font-bold">{editingPoster ? 'Edit Poster' : 'Create New Poster'}</h2>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div className="grid grid-cols-2 gap-5">
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Title *</label>
                  <input required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="input-field w-full" maxLength={100} />
                </div>
                
                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Description</label>
                  <textarea value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="input-field w-full min-h-[80px]" maxLength={300} />
                </div>

                <div className="col-span-2">
                  <label className="block text-sm font-medium mb-1">Poster Image {editingPoster ? '' : '*'}</label>
                  <div className="flex items-center gap-4 border-2 border-dashed border-[var(--border-color)] p-6 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer relative">
                    <input type="file" accept="image/*" onChange={e => setFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer w-full" required={!editingPoster} />
                    <div className="bg-indigo-100 dark:bg-indigo-900/30 p-3 rounded-full text-indigo-600">
                      <FiImage size={24} />
                    </div>
                    <div>
                      <p className="font-medium">{file ? file.name : 'Click or drop image to upload'}</p>
                      <p className="text-xs text-[var(--text-muted)]">High-resolution landscape image recommended for 3D carousel.</p>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Redirect URL</label>
                  <input type="url" placeholder="https://..." value={formData.redirectUrl} onChange={e => setFormData({...formData, redirectUrl: e.target.value})} className="input-field w-full" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Priority (Higher = First)</label>
                  <input type="number" value={formData.priority} onChange={e => setFormData({...formData, priority: parseInt(e.target.value)})} className="input-field w-full" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">Start Date (Optional Scheduling)</label>
                  <input type="datetime-local" value={formData.startDate} onChange={e => setFormData({...formData, startDate: e.target.value})} className="input-field w-full text-sm" />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-1">End Date (Optional Scheduling)</label>
                  <input type="datetime-local" value={formData.endDate} onChange={e => setFormData({...formData, endDate: e.target.value})} className="input-field w-full text-sm" />
                </div>

                <div className="col-span-2 flex items-center mt-2">
                  <input type="checkbox" id="isActive" checked={formData.isActive} onChange={e => setFormData({...formData, isActive: e.target.checked})} className="w-5 h-5 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500" />
                  <label htmlFor="isActive" className="ml-2 font-medium">Publish Immediately (Active)</label>
                </div>
              </div>

              <div className="flex gap-4 pt-4 border-t border-[var(--border-color)]">
                <button type="button" onClick={() => setShowModal(false)} className="btn-outline-primary flex-1">Cancel</button>
                <button type="submit" className="btn-primary flex-1">Save Poster</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagePosters;
