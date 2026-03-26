import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiUsers, FiBook, FiDollarSign, FiTrendingUp, FiUserPlus, FiTrash2 } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

import PosterCarousel from '../../components/ui/PosterCarousel';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try { const { data: r } = await API.get('/admin/analytics'); setData(r.data); } catch {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;

  const overview = data?.overview || {};
  const COLORS = ['#6366f1', '#a855f7', '#06b6d4', '#10b981', '#f59e0b'];

  return (
    <div className="space-y-8 animate-fade-in">
      <div><h1 className="text-3xl font-bold">Admin Dashboard 🛡️</h1><p className="text-[var(--color-text-secondary)]">System overview and management</p></div>
      
      <PosterCarousel />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {[
          { icon: <FiUsers />, label: 'Students', value: overview.totalStudents || 0, color: '#6366f1' },
          { icon: <FiUserPlus />, label: 'Teachers', value: overview.totalTeachers || 0, color: '#a855f7' },
          { icon: <FiBook />, label: 'Courses', value: overview.totalCourses || 0, color: '#06b6d4' },
          { icon: <FiTrendingUp />, label: 'Enrollments', value: overview.totalEnrollments || 0, color: '#10b981' },
          { icon: <FiDollarSign />, label: 'Revenue', value: `₹${overview.totalRevenue || 0}`, color: '#f59e0b' }
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white" style={{ background: s.color }}>{s.icon}</div>
            <div><p className="text-xs text-[var(--color-text-secondary)]">{s.label}</p><p className="text-xl font-bold">{s.value}</p></div>
          </motion.div>
        ))}
      </div>

      {data?.topCourses && data.topCourses.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Top Courses by Enrollment</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.topCourses}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="title" fontSize={11} />
              <YAxis fontSize={12} />
              <Tooltip contentStyle={{ borderRadius: 12, fontFamily: '"Times New Roman", serif' }} />
              <Bar dataKey="enrolledCount" fill="#6366f1" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data?.recentEnrollments && data.recentEnrollments.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Recent Enrollments</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="border-b border-[var(--color-border)] dark:border-[var(--color-border-dark)]">
                <th className="text-left py-3 px-2 font-semibold">Student</th><th className="text-left py-3 px-2 font-semibold">Course</th><th className="text-left py-3 px-2 font-semibold">Date</th>
              </tr></thead>
              <tbody>{data.recentEnrollments.map((e, i) => (
                <tr key={i} className="border-b border-[var(--color-border)] dark:border-[var(--color-border-dark)] last:border-0">
                  <td className="py-2.5 px-2">{e.student?.name}</td><td className="py-2.5 px-2">{e.course?.title}</td><td className="py-2.5 px-2">{new Date(e.createdAt).toLocaleDateString()}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboard;
