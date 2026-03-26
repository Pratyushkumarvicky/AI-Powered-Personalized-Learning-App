import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { FiBook, FiAward, FiTrendingUp, FiZap, FiClock, FiTarget } from 'react-icons/fi';
import { formatPrice, calculateLevel, xpForNextLevel } from '../../utils/helpers';
import PosterCarousel from '../../components/ui/PosterCarousel';

const StudentDashboard = () => {
  const { user } = useAuth();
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

  const xp = user?.progressData?.totalXP || 0;
  const level = calculateLevel(xp);
  const nextLevelXp = xpForNextLevel(xp);
  const xpProgress = ((xp % 100) / 100) * 100;

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Welcome back, {user?.name?.split(' ')[0]}! 👋</h1>
          <p className="text-[var(--color-text-secondary)] mt-1">Continue your learning journey</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="card !p-3 flex items-center gap-2">
            <FiZap className="text-amber-500" />
            <span className="font-bold text-sm">{user?.progressData?.streak || 0} day streak</span>
          </div>
        </div>
      </div>

      {/* Dynamic 3D Poster Presentation Section */}
      <PosterCarousel />




      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { icon: <FiTrendingUp size={22} />, label: 'Total XP', value: xp, color: '#6366f1' },
          { icon: <FiTarget size={22} />, label: 'Level', value: level, color: '#a855f7' },
          { icon: <FiBook size={22} />, label: 'Courses', value: data?.enrollments?.length || 0, color: '#06b6d4' },
          { icon: <FiAward size={22} />, label: 'Badges', value: data?.badges?.length || 0, color: '#f59e0b' }
        ].map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }} className="card flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-white" style={{ background: s.color }}>{s.icon}</div>
            <div><p className="text-sm text-[var(--color-text-secondary)]">{s.label}</p><p className="text-2xl font-bold">{s.value}</p></div>
          </motion.div>
        ))}
      </div>

      {/* XP Progress */}
      <div className="card">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold">Level Progress</h3>
          <span className="text-sm text-[var(--color-text-secondary)]">{xp % 100} / 100 XP to Level {level + 1}</span>
        </div>
        <div className="w-full h-3 bg-[#e2e8f0] dark:bg-[#334155] rounded-full overflow-hidden">
          <div className="h-full gradient-primary rounded-full transition-all duration-500" style={{ width: `${xpProgress}%` }}></div>
        </div>
      </div>



      {/* Badges */}
      {data?.badges && data.badges.length > 0 && (
        <div>
          <h2 className="text-xl font-bold mb-4">My Badges</h2>
          <div className="flex flex-wrap gap-3">
            {data.badges.map((b, i) => (
              <div key={i} className="card !p-3 flex items-center gap-2" title={b.description}>
                <span className="text-2xl">{b.icon}</span>
                <span className="text-sm font-bold">{b.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentDashboard;
