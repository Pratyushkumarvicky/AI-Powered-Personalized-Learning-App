import { useState, useEffect, useRef } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { FiPlayCircle, FiCheckCircle, FiHelpCircle, FiUser, FiExternalLink } from 'react-icons/fi';

const LessonViewer = () => {
  const { courseId, lessonId } = useParams();
  const navigate = useNavigate();
  const videoRef = useRef(null);
  const [lessons, setLessons] = useState([]);
  const [quizzes, setQuizzes] = useState([]);
  const [active, setActive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [completed, setCompleted] = useState([]);
  const [completedQuizzes, setCompletedQuizzes] = useState([]);
  const [course, setCourse] = useState(null);
  const [videoProgress, setVideoProgress] = useState({});
  const [canComplete, setCanComplete] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await API.get(`/student/course/${courseId}/lessons`);
        const fetchedLessons = data.data.lessons || [];
        const fetchedQuizzes = (data.data.quizzes || []).map(q => ({ ...q, isQuiz: true }));
        
        setLessons(fetchedLessons);
        setQuizzes(fetchedQuizzes);
        setCompleted(data.data.completedLessons || []);
        setCompletedQuizzes(data.data.completedQuizzes || []);
        setCourse(data.data.course || null);

        const allItems = [...fetchedLessons, ...fetchedQuizzes];
        const promoVideos = (data.data.course?.youtubeVideos || []).slice().sort((a, b) => (a.order || 0) - (b.order || 0));
        if (lessonId) { 
          setActive(allItems.find(item => item._id === lessonId) || (promoVideos.length > 0 ? { isPromoTrack: true, ...promoVideos[0] } : fetchedLessons[0])); 
        } else if (promoVideos.length > 0) {
          setActive({ isPromoTrack: true, ...promoVideos[0] });
        } else if (fetchedLessons.length > 0) { 
          setActive(fetchedLessons[0]); 
        } else if (fetchedQuizzes.length > 0) {
          setActive(fetchedQuizzes[0]);
        }
      } catch { toast.error('Failed to load course content'); }
      setLoading(false);
    };
    load();
  }, [courseId, lessonId]);

  const openVideoInNewTab = (video) => {
    const youtubeUrl = video?.youtubeUrl ?? video?.url ?? '';
    const localUrl = video?.localUrl ?? '';
    const target = localUrl || youtubeUrl;
    if (!target) {
      toast.error('Invalid Video URL');
      return;
    }
    window.open(target, '_blank', 'noopener,noreferrer');
  };

  const handleVideoProgress = (e) => {
    if (!active?._id) return;
    const video = e.target;
    if (!video.duration) return;
    const progress = (video.currentTime / video.duration) * 100;
    setVideoProgress(prev => ({ ...prev, [active._id]: progress }));
    // Allow complete after watching 80% of video
    if (progress >= 80) {
      setCanComplete(true);
    }
  };

  const handleVideoEnded = () => {
    setCanComplete(true);
    toast.success('Video completed! You can now mark this lesson as complete.');
  };

  const completeLesson = async () => {
    if (!active || active.isQuiz) return;
    try {
      await API.post(`/student/lesson/${active._id}/complete`, { timeSpent: 300 });
      toast.success('Lesson completed! +15 XP 🎉');
      setCompleted(prev => [...prev, active._id]);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
  };

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;

  return (
    <div className="flex flex-col lg:flex-row gap-6 animate-fade-in">
      <aside className="lg:w-72 shrink-0 space-y-6">
        {course?.youtubeVideos?.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-4 uppercase tracking-wider text-[var(--color-text-secondary)] text-xs">Course Videos</h2>
            <div className="space-y-2">
              {course.youtubeVideos.slice().sort((a, b) => (a.order || 0) - (b.order || 0)).map((video, idx) => {
                const youtubeUrl = video.youtubeUrl ?? video.url ?? '';
                const localUrl = video.localUrl ?? '';
                const thisKey = localUrl || youtubeUrl;
                const currentKey = active?.localUrl || active?.youtubeUrl || active?.url;
                const isActivePromo = !!active?.isPromoTrack && currentKey === thisKey;
                return (
                  <div key={`course-video-${idx}`} className={`w-full card border transition-all !p-3 !rounded-xl ${isActivePromo ? 'border-red-500 bg-red-50/50 dark:bg-red-900/20 shadow-sm' : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700'}`}>
                    <div className="flex items-center gap-3">
                      <button onClick={() => setActive({ isPromoTrack: true, ...video })} className="flex items-center gap-3 text-left flex-1 min-w-0">
                        <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${isActivePromo ? 'bg-red-500 text-white shadow-sm' : 'bg-red-100 text-red-600 dark:bg-red-900/50 dark:text-red-400'}`}>
                          <FiPlayCircle size={14} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-semibold truncate" title={video.title}>{video.title}</div>
                          {video.description && (
                            <div className="text-xs text-[var(--color-text-secondary)] truncate" title={video.description}>{video.description}</div>
                          )}
                        </div>
                      </button>
                      <button onClick={(e) => { e.preventDefault(); e.stopPropagation(); openVideoInNewTab(video); }} className="btn-secondary !text-xs !py-2 !px-3 whitespace-nowrap">Play</button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div>
          <h2 className="text-lg font-bold mb-4 uppercase tracking-wider text-[var(--color-text-secondary)] text-xs">Course Lessons</h2>
          <div className="space-y-2">
            {lessons.map((l, i) => (
              <button key={l._id} onClick={() => setActive(l)} className={`w-full text-left card border transition-all !p-3 flex items-center gap-3 !rounded-xl ${active?._id === l._id ? 'border-indigo-500 bg-indigo-50/50 dark:bg-indigo-900/20 shadow-sm' : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700'}`}>
                <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${completed.includes(l._id) ? 'bg-emerald-500 text-white shadow-sm' : 'bg-gray-200 text-gray-600 dark:bg-slate-700 dark:text-gray-300'}`}>
                  {completed.includes(l._id) ? <FiCheckCircle size={14} /> : <FiPlayCircle size={14} />}
                </div>
                <span className="text-sm font-semibold truncate leading-tight flex-1" title={l.title}>{l.title}</span>
              </button>
            ))}
            {lessons.length === 0 && <p className="text-sm text-[var(--color-text-muted)] italic">No lessons published yet.</p>}
          </div>
        </div>

        {course?.teachers?.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-4 uppercase tracking-wider text-[var(--color-text-secondary)] text-xs">Course Teachers</h2>
            <div className="space-y-2">
              {course.teachers.map((teacher, idx) => (
                <div key={`teacher-${idx}`} className="flex items-center gap-3 p-3 card !rounded-xl">
                  <div className="shrink-0 w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <FiUser size={16} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-sm font-semibold truncate">{teacher.name}</div>
                    <div className="text-xs text-[var(--color-text-secondary)] truncate">{teacher.email}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        {quizzes.length > 0 && (
          <div>
            <h2 className="text-lg font-bold mb-4 uppercase tracking-wider text-[var(--color-text-secondary)] text-xs">Knowledge Checks</h2>
            <div className="space-y-2">
              {quizzes.map((q, i) => (
                <button key={q._id} onClick={() => setActive(q)} className={`w-full text-left card border transition-all !p-3 flex items-center gap-3 !rounded-xl ${active?._id === q._id ? 'border-amber-500 bg-amber-50/50 dark:bg-amber-900/20 shadow-sm' : 'border-transparent hover:border-gray-200 dark:hover:border-gray-700'}`}>
                  <div className={`shrink-0 w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${completedQuizzes.includes(q._id) ? 'bg-emerald-500 text-white shadow-sm' : 'bg-amber-100 text-amber-600 dark:bg-amber-900/50 dark:text-amber-400'}`}>
                    {completedQuizzes.includes(q._id) ? <FiCheckCircle size={14} /> : <FiHelpCircle size={14} />}
                  </div>
                  <span className="text-sm font-semibold truncate leading-tight flex-1" title={q.title}>{q.title}</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </aside>

      <div className="flex-1">
        {active ? (
          active.isPromoTrack ? (
            <div className="card shadow-sm border border-red-100 dark:border-red-900/30 overflow-hidden !p-0">
               <div className="p-6 border-b border-gray-100 dark:border-slate-800">
                  <h1 className="text-2xl font-bold flex items-center gap-2"><FiPlayCircle className="text-red-500" /> {active.title}</h1>
                  <p className="text-[var(--color-text-secondary)] text-sm mt-1">Get an overview of {course?.title}</p>
               </div>
               <div className="bg-black w-full aspect-video relative">
                  {active.localUrl ? (
                    <video 
                      ref={videoRef}
                      src={active.localUrl} 
                      controls 
                      className="absolute inset-0 w-full h-full" 
                      onTimeUpdate={handleVideoProgress}
                      onEnded={handleVideoEnded}
                    />
                  ) : (active.youtubeUrl || active.url) ? (
                    <iframe 
                      src={(active.youtubeUrl || active.url).replace('watch?v=', 'embed/').split('&')[0]} 
                      title="YouTube video player" 
                      frameBorder="0" 
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                      allowFullScreen
                      className="absolute inset-0 w-full h-full"
                    ></iframe>
                  ) : (
                    <div className="flex items-center justify-center text-white h-full">Invalid Video URL</div>
                  )}
               </div>
            </div>
          ) : active.isQuiz ? (
            <div className="card text-center py-16 border-2 border-dashed border-amber-200 dark:border-amber-900/30 bg-amber-50/30 dark:bg-amber-900/10">
              <div className="w-20 h-20 bg-amber-100 dark:bg-amber-900/50 text-amber-500 rounded-full flex items-center justify-center mx-auto mb-6 shadow-sm">
                <FiHelpCircle size={36} />
              </div>
              <h1 className="text-3xl font-extrabold mb-3">{active.title}</h1>
              <p className="max-w-md mx-auto text-[var(--color-text-secondary)] mb-8 leading-relaxed">
                {active.description || 'Test your knowledge on what you have learned so far.'}
              </p>
              
              <div className="flex justify-center gap-6 mb-10 text-sm font-semibold">
                <div className="bg-white dark:bg-slate-800 shadow-sm px-4 py-2 rounded-lg border border-gray-100 dark:border-slate-700">
                  <span className="text-[var(--color-text-muted)] block text-xs uppercase mb-0.5">Time Limit</span>
                  {active.timeLimit > 0 ? `${active.timeLimit} mins` : 'No Limit'}
                </div>
                <div className="bg-white dark:bg-slate-800 shadow-sm px-4 py-2 rounded-lg border border-gray-100 dark:border-slate-700">
                  <span className="text-[var(--color-text-muted)] block text-xs uppercase mb-0.5">Passing Score</span>
                  {active.passingScore}%
                </div>
              </div>

              {completedQuizzes.includes(active._id) ? (
                <div className="space-y-4">
                  <span className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full font-bold shadow-sm">
                    <FiCheckCircle size={16} /> You have already completed this quiz
                  </span>
                  <div>
                    <button onClick={() => navigate(`/student/quiz/${active._id}`)} className="btn-secondary mt-4">Retake Quiz</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => navigate(`/student/quiz/${active._id}`)} className="btn-primary !bg-amber-500 hover:!bg-amber-600 !shadow-amber-500/30 !px-10 !py-3 !text-lg">
                  Start Quiz Now
                </button>
              )}
            </div>
          ) : (
            <div className="card shadow-sm border border-gray-100 dark:border-slate-800">
              <div className="flex items-center justify-between mb-6 pb-4 border-b border-gray-100 dark:border-slate-800">
                <div>
                  <h1 className="text-2xl font-bold">{active.title}</h1>
                  <span className="badge badge-rare text-xs mt-2 uppercase tracking-wider bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-800/50">
                    {active.type} · {active.difficulty}
                  </span>
                </div>
                {!completed.includes(active._id) && (
                  <div className="flex items-center gap-3">
                    {active.videoUrl && (
                      <div className="text-xs text-[var(--color-text-secondary)]">
                        Watch {(videoProgress[active._id] || 0).toFixed(0)}%
                      </div>
                    )}
                    <button 
                      onClick={completeLesson} 
                      disabled={active.videoUrl && !canComplete && (videoProgress[active._id] || 0) < 80}
                      className="btn-primary !text-sm flex items-center gap-2 shadow-indigo-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <FiCheckCircle /> Mark Complete
                    </button>
                  </div>
                )}
                {completed.includes(active._id) && (
                  <span className="badge badge-common flex items-center gap-1 bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800/50">
                    <FiCheckCircle size={14} /> Completed
                  </span>
                )}
              </div>
              
              {active.videoUrl && (
                <div className="mb-8 rounded-2xl overflow-hidden shadow-md border border-gray-200 dark:border-slate-700 bg-black">
                  <video
                    ref={videoRef}
                    src={active.videoUrl}
                    className="w-full aspect-video"
                    controls
                    onTimeUpdate={handleVideoProgress}
                    onEnded={handleVideoEnded}
                  />
                </div>
              )}
              
              <div className="prose max-w-none text-base leading-relaxed text-[var(--color-text-body)]" style={{ whiteSpace: 'pre-wrap' }}>
                {active.content}
              </div>
            </div>
          )
        ) : (
          <div className="card text-center py-20 border-dashed border-2 border-gray-200 dark:border-gray-800 bg-transparent">
            <p className="text-6xl mb-4 opacity-50">📖</p>
            <p className="font-bold text-xl mb-1 text-[var(--color-text-primary)]">No curriculum available yet</p>
            <p className="text-[var(--color-text-secondary)]">Check back later when the instructor publishes content.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LessonViewer;
