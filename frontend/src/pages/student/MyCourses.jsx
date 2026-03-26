import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { motion } from 'framer-motion';

const MyCourses = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data: res } = await API.get('/student/progress');
        setData(res.data);
      } catch {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">My Enrolled Courses</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">Pick up right where you left off.</p>
      </div>

      <div>
        {data?.enrollments && data.enrollments.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {data.enrollments.map((e, i) => (
              <motion.div key={i} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                <Link to={`/student/course/${e.course?._id || e.course}`} className="card-elevated block group flex flex-col h-full !p-0 overflow-hidden">
                  <div className="relative h-44 w-full bg-gray-900 overflow-hidden group">
                    <img src={e.course?.thumbnail || [
                      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
                      'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
                      'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
                      'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
                      'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80'
                    ][i % 5]} alt={e.course?.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60"></div>

                    <div className="absolute bottom-3 left-3">
                      <span className="px-2.5 py-1 text-[10px] font-bold rounded bg-black/50 backdrop-blur-md border border-white/20 uppercase tracking-widest text-white">
                        {e.course?.category || 'Active'}
                      </span>
                    </div>
                  </div>
                  
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="text-lg font-extrabold mb-4 line-clamp-2 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                      {e.course?.title || 'Enrolled Course'}
                    </h3>
                    <div className="mt-auto">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold text-[var(--color-text-secondary)] uppercase tracking-wider">Course Progress</span>
                        <span className="text-xs font-bold text-indigo-500">{e.progress || 0}%</span>
                      </div>
                      <div className="w-full h-2 bg-[#e2e8f0] dark:bg-[#334155] rounded-full overflow-hidden">
                        <div className="h-full bg-indigo-500 rounded-full transition-all duration-500" style={{ width: `${e.progress || 0}%` }}></div>
                      </div>
                    </div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <p className="text-4xl mb-3">📖</p>
            <p className="font-bold text-lg">No courses yet</p>
            <p className="text-sm text-[var(--color-text-secondary)] mb-4">Start your learning journey by exploring our course library</p>
            <Link to="/student/courses" className="btn-primary">Browse Courses</Link>
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default MyCourses;
