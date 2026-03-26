import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { FiBook, FiUsers, FiVideo, FiBarChart2 } from 'react-icons/fi';
import { motion } from 'framer-motion';

import PosterCarousel from '../../components/ui/PosterCarousel';

const TeacherDashboard = () => {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try { const { data } = await API.get('/teacher/courses'); setCourses(data.data || []); } catch {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;
  const totalStudents = courses.reduce((s, c) => s + (c.enrolledStudents?.length || 0), 0);

  return (
    <div className="space-y-8 animate-fade-in">
      <div><h1 className="text-3xl font-bold">Welcome, {user?.name?.split(' ')[0]}! 👨‍🏫</h1><p className="text-[var(--color-text-secondary)]">Manage your courses and students</p></div>
      
      <PosterCarousel />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: <FiBook />, label: 'My Courses', value: courses.length, color: '#6366f1' },
          { icon: <FiUsers />, label: 'Total Students', value: totalStudents, color: '#a855f7' },
          { icon: <FiVideo />, label: 'Live Classes', value: '—', color: '#06b6d4' },
          { icon: <FiBarChart2 />, label: 'Avg. Score', value: '—', color: '#10b981' }
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white text-xl" style={{ background: s.color }}>{s.icon}</div>
            <div><p className="text-sm text-[var(--color-text-secondary)]">{s.label}</p><p className="text-2xl font-bold">{s.value}</p></div>
          </motion.div>
        ))}
      </div>

      <div>
        <h2 className="text-xl font-bold mb-4">My Courses</h2>
        {courses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((c, i) => (
              <div key={c._id} className="bg-[var(--bg-card)] rounded-2xl overflow-hidden border border-[var(--border-color)] shadow-sm hover:shadow-xl hover:border-indigo-500/50 transition-all duration-300 group flex flex-col h-full">
                <div className="h-44 relative bg-gray-900 overflow-hidden group">
                  <img src={c.thumbnail || [
                    'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
                    'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
                    'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
                    'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
                    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80'
                  ][i % 5]} alt={c.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60"></div>
                  
                  <div className="absolute bottom-3 left-3 flex flex-wrap gap-2 text-white">
                    <span className="px-2.5 py-1 text-[10px] font-bold rounded bg-black/50 backdrop-blur-md border border-white/20 uppercase tracking-widest">
                      {c.category || 'General'}
                    </span>
                  </div>
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <h3 className="text-lg font-extrabold mb-2 line-clamp-2 leading-tight group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {c.title}
                  </h3>
                  <p className="font-mono text-[11px] text-[var(--color-text-secondary)] mb-4 bg-gray-100 dark:bg-gray-800 w-max px-2 py-1 rounded border border-gray-200 dark:border-gray-700 shadow-inner">Code: {c.courseCode}</p>
                  
                  <div className="mt-auto pt-4 border-t border-[var(--border-color)] flex justify-between text-xs text-[var(--color-text-secondary)] font-bold uppercase tracking-wider">
                    <span className="flex items-center gap-1.5"><FiUsers size={14} className="text-indigo-500" /> {c.enrolledStudents?.length || 0} Students</span>
                    <span className="flex items-center gap-1.5"><FiBook size={14} className="text-purple-500" /> {c.lessons?.length || 0} Lessons</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12"><p className="text-4xl mb-3">📚</p><p className="font-bold">No courses assigned yet</p><p className="text-sm text-[var(--color-text-secondary)]">Ask your admin to assign courses to you</p></div>
        )}
      </div>
    </div>
  );
};

export default TeacherDashboard;
