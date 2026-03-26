import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';

const Leaderboard = () => {
  const { user } = useAuth();
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try { const { data } = await API.get('/student/leaderboard'); setLeaders(data.data || []); } catch {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;

  const medals = ['🥇', '🥈', '🥉'];

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold text-center">🏆 Leaderboard</h1>

      {leaders.length > 0 ? (
        <div className="space-y-2">
          {leaders.map((l, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
              className={`card !p-4 flex items-center gap-4 ${l.name === user?.name ? 'ring-2 ring-[var(--color-primary)]' : ''}`}
            >
              <span className="text-2xl w-10 text-center">{i < 3 ? medals[i] : <span className="text-lg font-bold text-[var(--color-text-secondary)]">{l.rank}</span>}</span>
              <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
                {l.profileImage ? <img src={l.profileImage} className="w-full h-full rounded-full object-cover" alt="" /> : l.name?.[0]}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-sm truncate">{l.name} {l.name === user?.name && <span className="text-xs text-[var(--color-primary)]">(You)</span>}</p>
                <p className="text-xs text-[var(--color-text-secondary)]">Level {l.level} · {l.streak}🔥</p>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm gradient-text">{l.xp} XP</p>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="card text-center py-12"><p className="text-4xl mb-3">🏆</p><p className="font-bold">No rankings yet</p></div>
      )}
    </div>
  );
};

export default Leaderboard;
