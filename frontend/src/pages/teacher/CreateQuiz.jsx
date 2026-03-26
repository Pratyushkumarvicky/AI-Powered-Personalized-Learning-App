import { useState, useEffect } from 'react';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { FiPlus, FiTrash2 } from 'react-icons/fi';

const CreateQuiz = () => {
  const [courses, setCourses] = useState([]);
  const [form, setForm] = useState({ title: '', description: '', courseId: '', timeLimit: 0, passingScore: 60 });
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { API.get('/teacher/courses').then(r => setCourses(r.data.data || [])).catch(() => {}); }, []);

  const addQuestion = () => {
    setQuestions([...questions, { questionText: '', type: 'mcq', options: ['', '', '', ''], correctAnswer: '', points: 10, difficulty: 'medium' }]);
  };

  const updateQ = (i, field, value) => {
    const q = [...questions]; q[i] = { ...q[i], [field]: value }; setQuestions(q);
  };

  const updateOption = (qi, oi, value) => {
    const q = [...questions]; q[qi].options[oi] = value; setQuestions(q);
  };

  const removeQ = (i) => setQuestions(questions.filter((_, j) => j !== i));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (questions.length === 0) { toast.error('Add at least one question'); return; }
    setLoading(true);
    try {
      await API.post('/teacher/quiz', { ...form, questions });
      toast.success('Quiz created! 🎉');
      setForm({ ...form, title: '', description: '' });
      setQuestions([]);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed'); }
    setLoading(false);
  };

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <h1 className="text-3xl font-bold mb-6">Create Quiz</h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="card space-y-4">
          <div><label className="block text-sm font-semibold mb-2">Course</label><select value={form.courseId} onChange={e => setForm({...form, courseId: e.target.value})} className="input-field" required><option value="">Select</option>{courses.map(c => <option key={c._id} value={c._id}>{c.title}</option>)}</select></div>
          <div><label className="block text-sm font-semibold mb-2">Quiz Title</label><input type="text" value={form.title} onChange={e => setForm({...form, title: e.target.value})} className="input-field" required /></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="block text-sm font-semibold mb-2">Time Limit (min, 0=none)</label><input type="number" value={form.timeLimit} onChange={e => setForm({...form, timeLimit: parseInt(e.target.value)})} className="input-field" min="0" /></div>
            <div><label className="block text-sm font-semibold mb-2">Passing Score (%)</label><input type="number" value={form.passingScore} onChange={e => setForm({...form, passingScore: parseInt(e.target.value)})} className="input-field" min="0" max="100" /></div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold">Questions ({questions.length})</h2>
            <button type="button" onClick={addQuestion} className="btn-secondary !py-2 !px-4 !text-sm flex items-center gap-2"><FiPlus /> Add Question</button>
          </div>

          {questions.map((q, i) => (
            <div key={i} className="card">
              <div className="flex items-center justify-between mb-3">
                <span className="font-bold text-sm">Question {i + 1}</span>
                <button type="button" onClick={() => removeQ(i)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><FiTrash2 size={16} /></button>
              </div>
              <div className="space-y-3">
                <input type="text" value={q.questionText} onChange={e => updateQ(i, 'questionText', e.target.value)} className="input-field" placeholder="Question text" required />
                <div className="grid grid-cols-2 gap-3">
                  <select value={q.type} onChange={e => updateQ(i, 'type', e.target.value)} className="input-field"><option value="mcq">MCQ</option><option value="fill_blank">Fill in Blank</option><option value="drag_drop">Drag & Drop</option></select>
                  <input type="number" value={q.points} onChange={e => updateQ(i, 'points', parseInt(e.target.value))} className="input-field" placeholder="Points" min="1" />
                </div>
                {q.type === 'mcq' && (
                  <>
                    <p className="text-xs font-semibold text-[var(--color-text-secondary)]">Options</p>
                    {q.options.map((opt, j) => (
                      <input key={j} type="text" value={opt} onChange={e => updateOption(i, j, e.target.value)} className="input-field" placeholder={`Option ${j+1}`} />
                    ))}
                  </>
                )}
                <input type="text" value={q.correctAnswer} onChange={e => updateQ(i, 'correctAnswer', e.target.value)} className="input-field" placeholder="Correct answer" required />
              </div>
            </div>
          ))}
        </div>

        <button type="submit" disabled={loading} className="btn-primary w-full !py-3 disabled:opacity-60">{loading ? 'Creating...' : 'Create Quiz'}</button>
      </form>
    </div>
  );
};

export default CreateQuiz;
