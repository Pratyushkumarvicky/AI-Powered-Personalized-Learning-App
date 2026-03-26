import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const LiveClasses = () => {
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try { const { data } = await API.get('/student/live-classes'); setClasses(data.data || []); } catch {}
      setLoading(false);
    };
    load();
  }, []);

  const join = async (id) => {
    try {
      const { data } = await API.post(`/live-classes/${id}/join`);
      window.open(data.data.joinUrl, '_blank');
    } catch { toast.error('Failed to join class'); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Live Classes</h1>
      {classes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {classes.map(c => (
            <div key={c._id} className="card">
              <div className={`badge ${c.status === 'live' ? 'bg-green-100 text-green-700' : 'badge-rare'} mb-3`}>
                {c.status === 'live' ? '🔴 LIVE NOW' : '📅 Scheduled'}
              </div>
              <h3 className="font-bold text-lg mb-1">{c.title}</h3>
              <p className="text-sm text-[var(--color-text-secondary)] mb-1">{c.course?.title}</p>
              <p className="text-sm text-[var(--color-text-secondary)] mb-4">Teacher: {c.teacher?.name} · {new Date(c.scheduledAt).toLocaleString()}</p>
              <button onClick={() => join(c._id)} className="btn-primary w-full !text-sm">
                {c.status === 'live' ? 'Join Now' : 'Join When Live'}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12"><p className="text-4xl mb-3">📹</p><p className="font-bold">No upcoming classes</p></div>
      )}
    </div>
  );
};

export default LiveClasses;
