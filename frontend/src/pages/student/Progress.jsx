import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';

const Progress = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try { const { data: r } = await API.get('/progress/dashboard'); setData(r.data); } catch {}
      setLoading(false);
    };
    load();
  }, []);

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;
  if (!data) return <div className="card text-center py-12"><p className="text-4xl mb-3">📊</p><p className="font-bold">No progress data yet</p></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Progress Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card text-center"><p className="text-sm text-[var(--color-text-secondary)]">Total Courses</p><p className="text-3xl font-bold gradient-text">{data.summary?.totalCourses || 0}</p></div>
        <div className="card text-center"><p className="text-sm text-[var(--color-text-secondary)]">Completed</p><p className="text-3xl font-bold text-green-500">{data.summary?.completedCourses || 0}</p></div>
        <div className="card text-center"><p className="text-sm text-[var(--color-text-secondary)]">Avg Progress</p><p className="text-3xl font-bold text-amber-500">{data.summary?.avgProgress || 0}%</p></div>
      </div>

      {data.weeklyActivity && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Weekly Activity (Minutes)</h2>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={data.weeklyActivity}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="day" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip contentStyle={{ borderRadius: 12, fontFamily: '"Times New Roman", serif' }} />
              <Bar dataKey="minutes" fill="#6366f1" radius={[6,6,0,0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {data.recentQuiz && data.recentQuiz.length > 0 && (
        <div className="card">
          <h2 className="text-lg font-bold mb-4">Recent Quiz Scores</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={data.recentQuiz.map(r => ({ name: r.quiz?.title?.slice(0,15) || 'Quiz', score: r.percentage }))}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" fontSize={11} />
              <YAxis fontSize={12} domain={[0, 100]} />
              <Tooltip contentStyle={{ borderRadius: 12, fontFamily: '"Times New Roman", serif' }} />
              <Line type="monotone" dataKey="score" stroke="#a855f7" strokeWidth={3} dot={{ fill: '#a855f7', r: 5 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default Progress;
