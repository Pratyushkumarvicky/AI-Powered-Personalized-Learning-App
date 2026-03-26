import { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';

const QuizPage = () => {
  const { quizId } = useParams();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await API.get(`/quizzes/${quizId}`);
        setQuiz(data.data);
        if (data.data.timeLimit > 0) setTimeLeft(data.data.timeLimit * 60);
      } catch { toast.error('Failed to load quiz'); }
      setLoading(false);
    };
    load();
  }, [quizId]);

  useEffect(() => {
    if (!started || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) { clearInterval(timer); handleSubmit(); return 0; }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [started, timeLeft]);

  const handleSubmit = async () => {
    if (submitting) return;
    setSubmitting(true);
    try {
      const answerArray = Object.entries(answers).map(([qId, answer]) => ({ questionId: qId, answer, timeTaken: 10 }));
      const { data } = await API.post(`/student/quiz/${quizId}/submit`, { answers: answerArray, timeTaken: quiz.timeLimit ? (quiz.timeLimit * 60 - timeLeft) : 0 });
      setResult(data.data.result);
      toast.success(data.message);
    } catch (err) { toast.error(err.response?.data?.message || 'Submission failed'); }
    setSubmitting(false);
  };

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;
  if (!quiz) return <div className="card text-center py-12">Quiz not found</div>;

  if (result) return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="card text-center">
        <div className="text-6xl mb-4">{result.passed ? '🎉' : '📝'}</div>
        <h1 className="text-3xl font-bold mb-2">{result.passed ? 'Quiz Passed!' : 'Keep Trying!'}</h1>
        <p className="text-xl font-bold gradient-text mb-4">{result.percentage}%</p>
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="card !p-3"><p className="text-sm text-[var(--color-text-secondary)]">Score</p><p className="font-bold">{result.score}/{result.totalPoints}</p></div>
          <div className="card !p-3"><p className="text-sm text-[var(--color-text-secondary)]">XP Earned</p><p className="font-bold text-amber-500">+{result.xpEarned}</p></div>
          <div className="card !p-3"><p className="text-sm text-[var(--color-text-secondary)]">Attempt</p><p className="font-bold">#{result.attemptNumber}</p></div>
        </div>
        <button onClick={() => window.history.back()} className="btn-primary">Go Back</button>
      </div>
    </div>
  );

  if (!started) return (
    <div className="max-w-2xl mx-auto animate-fade-in">
      <div className="card text-center">
        <h1 className="text-3xl font-bold mb-4">{quiz.title}</h1>
        <p className="text-[var(--color-text-secondary)] mb-6">{quiz.description}</p>
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="card !p-3"><p className="text-xs text-[var(--color-text-secondary)]">Questions</p><p className="font-bold">{quiz.questions?.length || 0}</p></div>
          <div className="card !p-3"><p className="text-xs text-[var(--color-text-secondary)]">Time Limit</p><p className="font-bold">{quiz.timeLimit ? `${quiz.timeLimit} min` : 'None'}</p></div>
          <div className="card !p-3"><p className="text-xs text-[var(--color-text-secondary)]">Passing</p><p className="font-bold">{quiz.passingScore}%</p></div>
        </div>
        <button onClick={() => setStarted(true)} className="btn-primary !text-lg !px-12 !py-4">Start Quiz</button>
      </div>
    </div>
  );

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      {quiz.timeLimit > 0 && (
        <div className={`sticky top-0 z-10 card !p-3 mb-4 flex items-center justify-between ${timeLeft < 60 ? 'ring-2 ring-red-500' : ''}`}>
          <span className="font-bold">⏱ {Math.floor(timeLeft/60)}:{String(timeLeft%60).padStart(2,'0')}</span>
          <span className="text-sm">{Object.keys(answers).length}/{quiz.questions.length} answered</span>
        </div>
      )}

      <div className="space-y-6">
        {quiz.questions?.map((q, i) => (
          <div key={q._id} className="card">
            <div className="flex items-start gap-3 mb-4">
              <span className="w-8 h-8 rounded-lg gradient-primary flex items-center justify-center text-white text-sm font-bold shrink-0">{i+1}</span>
              <p className="font-semibold text-base">{q.questionText}</p>
            </div>

            {q.type === 'mcq' && (
              <div className="space-y-2 ml-11">
                {q.options?.map((opt, j) => (
                  <button key={j} onClick={() => setAnswers({...answers, [q._id]: opt})} className={`w-full text-left px-4 py-3 rounded-xl border-2 text-sm transition-all ${answers[q._id] === opt ? 'border-[var(--color-primary)] bg-indigo-50 dark:bg-indigo-950 font-semibold' : 'border-[var(--color-border)] dark:border-[var(--color-border-dark)] hover:border-[var(--color-primary)]'}`}>
                    {opt}
                  </button>
                ))}
              </div>
            )}

            {q.type === 'fill_blank' && (
              <div className="ml-11">
                <input type="text" value={answers[q._id] || ''} onChange={e => setAnswers({...answers, [q._id]: e.target.value})} className="input-field" placeholder="Type your answer..." aria-label={`Answer for question ${i+1}`} />
              </div>
            )}

            {q.type === 'drag_drop' && q.dragDropItems && (
              <div className="ml-11 space-y-2">
                <p className="text-sm text-[var(--color-text-secondary)] mb-2">Arrange in correct order (enter numbers separated by commas):</p>
                {q.dragDropItems.items?.map((item, j) => (
                  <div key={j} className="px-4 py-2 rounded-lg bg-[#f1f5f9] dark:bg-[#1e293b] text-sm">{j+1}. {item}</div>
                ))}
                <input type="text" value={answers[q._id] || ''} onChange={e => setAnswers({...answers, [q._id]: e.target.value})} className="input-field mt-2" placeholder="e.g., 2,1,3,4" aria-label="Drag drop order" />
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="mt-8 text-center">
        <button onClick={handleSubmit} disabled={submitting} className="btn-primary !px-12 !py-4 !text-base disabled:opacity-60">
          {submitting ? 'Submitting...' : 'Submit Quiz'}
        </button>
      </div>
    </div>
  );
};

export default QuizPage;
