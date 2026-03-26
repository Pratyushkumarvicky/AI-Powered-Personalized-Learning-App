import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  LineChart, Line, BarChart, Bar, RadarChart, PolarGrid, 
  PolarAngleAxis, PolarRadiusAxis, Radar, XAxis, YAxis, 
  CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { FiRefreshCcw, FiTarget, FiActivity, FiCpu, FiTrendingUp } from 'react-icons/fi';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const AIPerformanceDashboard = ({ data }) => {
  const [loadingAI, setLoadingAI] = useState(false);
  const [suggestion, setSuggestion] = useState(
    data?.aiSuggestionsHistory?.length > 0 
      ? data.aiSuggestionsHistory[data.aiSuggestionsHistory.length - 1] 
      : null
  );

  const handleGenerateAI = async () => {
    setLoadingAI(true);
    try {
      const res = await API.post('/student/ai-suggestions');
      setSuggestion(res.data.data);
      toast.success('AI Suggestion generated!');
    } catch (err) {
      toast.error('Failed to generate AI suggestion');
    } finally {
      setLoadingAI(false);
    }
  };

  // Prepare Chart Data
  const performanceData = (data?.quizHistory || []).map((q, i) => ({
    name: `Quiz ${i + 1}`,
    score: q.score
  })).slice(-10); // Last 10 quizzes

  const weakTopicsCount = (suggestion?.weakAreas || data?.performanceMetrics?.weakAreas || []).reduce((acc, topic) => {
    acc[topic] = (acc[topic] || 0) + 1;
    return acc;
  }, {});
  
  const barData = Object.keys(weakTopicsCount).map(k => ({
    subject: k,
    frequency: weakTopicsCount[k] * 20 // Scaled for visual effect if small
  }));

  const radarData = [
    { subject: 'Consistency', A: 85, fullMark: 100 },
    { subject: 'Accuracy', A: data?.performanceMetrics?.averageScore || 50, fullMark: 100 },
    { subject: 'Speed', A: 70, fullMark: 100 },
    { subject: 'Retention', A: 60, fullMark: 100 },
    { subject: 'Focus', A: 90, fullMark: 100 }
  ];

  return (
    <div className="space-y-6 mt-10">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <FiCpu className="text-indigo-500" /> AI Suggestions & Analytics
        </h2>
        <button 
          onClick={handleGenerateAI} 
          disabled={loadingAI}
          className="btn-primary flex items-center gap-2 text-sm"
        >
          {loadingAI ? <span className="spinner w-4 h-4 border-2"></span> : <FiRefreshCcw />}
          Generate AI Plan
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Line Chart - Performance */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card col-span-1 lg:col-span-2">
          <h3 className="font-bold flex items-center gap-2 mb-4"><FiTrendingUp className="text-blue-500"/> Performance Trend</h3>
          <div className="h-64">
            {performanceData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={performanceData}>
                  <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                  <XAxis dataKey="name" stroke="var(--color-text-secondary)" fontSize={12} />
                  <YAxis stroke="var(--color-text-secondary)" fontSize={12} domain={[0, 100]} />
                  <Tooltip contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} />
                  <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-[var(--color-text-secondary)]">Complete quizzes to see performance data.</div>
            )}
          </div>
        </motion.div>

        {/* Radar Chart - AI Analysis */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="card">
          <h3 className="font-bold flex items-center gap-2 mb-4"><FiTarget className="text-purple-500"/> Skill Radar</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={radarData}>
                <PolarGrid stroke="var(--color-border)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--color-text-secondary)', fontSize: 10 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Student" dataKey="A" stroke="#a855f7" fill="#a855f7" fillOpacity={0.4} />
                <Tooltip />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* AI Suggestion Card */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="card col-span-1 lg:col-span-2 gradient-card relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mt-10 -mr-10"></div>
          <h3 className="font-bold flex items-center gap-2 mb-4 text-white"><FiCpu /> AI Adaptive Study Plan</h3>
          
          {suggestion ? (
            <div className="space-y-4 text-white">
              <div>
                <span className="text-white/70 text-sm uppercase tracking-wider font-bold">Difficulty Adjusted To</span>
                <p className="font-bold text-xl capitalize mt-1">{suggestion.difficultyLevel}</p>
              </div>
              <div className="bg-black/20 p-4 rounded-xl border border-white/10 backdrop-blur-sm">
                <span className="text-white/70 text-xs uppercase tracking-wider font-bold mb-2 block">AI Personalized Note</span>
                <p className="italic">"{suggestion.aiMessage}"</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-black/10 p-4 rounded-xl">
                   <span className="text-white/70 text-xs uppercase tracking-wider font-bold block mb-2">Recommended Next Topics</span>
                   <ul className="list-disc pl-4 text-sm space-y-1">
                     {suggestion.nextTopics?.map((t, i) => <li key={i}>{t}</li>)}
                   </ul>
                </div>
                <div className="bg-black/10 p-4 rounded-xl">
                   <span className="text-white/70 text-xs uppercase tracking-wider font-bold block mb-2">Focus Areas (Weaknesses)</span>
                   <ul className="list-disc pl-4 text-sm space-y-1 text-red-200">
                     {suggestion.weakAreas?.map((w, i) => <li key={i}>{w}</li>)}
                   </ul>
                </div>
              </div>
              <div>
                <span className="text-white/70 text-sm uppercase tracking-wider font-bold">Action Plan</span>
                <p className="text-sm mt-1">{suggestion.studyPlan}</p>
              </div>
            </div>
          ) : (
             <div className="h-40 flex flex-col items-center justify-center text-center text-white/70">
                <FiActivity size={32} className="mb-2 opacity-50" />
                <p>Click "Generate AI Plan" to let Gemini analyze your data and create a custom strategy.</p>
             </div>
          )}
        </motion.div>

        {/* Bar Chart - Weak Topics */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="card">
          <h3 className="font-bold flex items-center gap-2 mb-4"><FiActivity className="text-red-500"/> Concept Mastery</h3>
          <div className="h-64">
            {barData.length > 0 ? (
               <ResponsiveContainer width="100%" height="100%">
                 <BarChart data={barData} layout="vertical" margin={{ top: 5, right: 20, left: 20, bottom: 5 }}>
                   <CartesianGrid strokeDasharray="3 3" horizontal={false} opacity={0.1} />
                   <XAxis type="number" hide />
                   <YAxis dataKey="subject" type="category" stroke="var(--color-text-secondary)" fontSize={11} width={80} tickLine={false} axisLine={false} />
                   <Tooltip cursor={{fill: 'transparent'}} />
                   <Bar dataKey="frequency" fill="#ef4444" radius={[0, 4, 4, 0]} barSize={20} />
                 </BarChart>
               </ResponsiveContainer>
            ) : (
               <div className="h-full flex flex-col items-center justify-center text-sm text-[var(--color-text-secondary)] text-center">
                 <p>No weak topics detected yet.</p>
                 <p className="text-xs mt-1">Keep taking quizzes!</p>
               </div>
            )}
          </div>
        </motion.div>

      </div>
    </div>
  );
};

export default AIPerformanceDashboard;
