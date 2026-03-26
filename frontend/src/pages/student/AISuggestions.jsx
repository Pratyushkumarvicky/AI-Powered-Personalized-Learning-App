import { useState, useEffect } from 'react';
import API from '../../api/axios';
import AIPerformanceDashboard from './AIPerformanceDashboard';
import { motion } from 'framer-motion';

const AISuggestions = () => {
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
        <h1 className="text-3xl font-bold">AI Suggestions & Analytics</h1>
        <p className="text-[var(--color-text-secondary)] mt-1">Deep dive into your personalized learning metrics and AI study plans.</p>
      </div>
      
      {/* AI Advanced Analytical Dashboard */}
      <AIPerformanceDashboard data={data} />
    </motion.div>
  );
};

export default AISuggestions;
