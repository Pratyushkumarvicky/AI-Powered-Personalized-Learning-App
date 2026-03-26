import { useState, useEffect } from 'react';
import API from '../../api/axios';
import { formatPrice } from '../../utils/helpers';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';
import { FiSearch, FiFilter } from 'react-icons/fi';

const Courses = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await API.get('/student/courses', { params: { search } });
        setCourses(data.data.courses || []);
      } catch {}
      setLoading(false);
    };
    load();
  }, [search]);

  const enroll = async (courseId, isFree) => {
    try {
      if (!isFree) {
        const { data } = await API.post('/payment/create-order', { courseId });
        const options = {
          key: data.data.key,
          amount: data.data.amount,
          currency: data.data.currency,
          name: 'SmartTutor AI',
          description: 'Course Purchase',
          order_id: data.data.orderId,
          handler: async (response) => {
            try {
              await API.post('/payment/verify', { ...response, paymentMethod: 'card' });
              toast.success('Payment successful! You are now enrolled.');
              window.location.reload();
            } catch { toast.error('Payment verification failed.'); }
          },
          theme: { color: '#6366f1' }
        };
        if (window.Razorpay) {
          const rzp = new window.Razorpay(options);
          rzp.open();
        } else {
          toast.error('Payment gateway loading. Please try again.');
        }
        return;
      }
      await API.post(`/student/enroll/${courseId}`);
      toast.success('Enrolled successfully! 🎉');
      window.location.reload();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Enrollment failed');
    }
  };

  const filtered = filter === 'free' ? courses.filter(c => c.isFree) : filter === 'paid' ? courses.filter(c => !c.isFree) : courses;

  if (loading) return <div className="flex justify-center py-20"><div className="spinner"></div></div>;

  return (
    <div className="space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">Course Library</h1>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative flex-1">
          <FiSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-[var(--color-text-secondary)]" />
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search courses..." className="input-field !pl-12" aria-label="Search courses" id="course-search" />
        </div>
        <div className="flex gap-2">
          {['all', 'free', 'paid'].map(f => (
            <button key={f} onClick={() => setFilter(f)} className={`px-5 py-2.5 rounded-xl text-sm font-semibold capitalize transition-all ${filter === f ? 'gradient-primary text-white' : 'bg-[#f1f5f9] dark:bg-[#1e293b] hover:bg-[#e2e8f0]'}`}>{f}</button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {filtered.map((course, i) => (
          <motion.div key={course._id} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }} 
            className="card-elevated group flex flex-col h-full !p-0 overflow-hidden"
          >
            {/* Thumbnail Header */}
            <div className="relative h-48 w-full bg-gray-900 overflow-hidden group">
              <img src={course.thumbnail || [
                  'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
                  'https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=800&q=80',
                  'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=800&q=80',
                  'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&q=80',
                  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&q=80'
                ][i % 5]} alt={course.title} className="w-full h-full object-cover opacity-80 group-hover:opacity-100 group-hover:scale-105 transition-all duration-500" loading="lazy" />
              <div className="absolute inset-0 bg-gradient-to-t from-gray-900 via-transparent to-transparent opacity-60"></div>
              
              {/* Badges overlay */}
              <div className="absolute top-4 right-4 flex items-center gap-2">
                <span className={`px-3 py-1 font-bold rounded-lg text-sm shadow-sm backdrop-blur-md border ${course.isFree ? 'bg-green-500/90 border-green-400 text-white' : 'bg-indigo-600/90 border-indigo-500 text-white flex items-center gap-1'}`}>
                  {course.isFree ? 'FREE' : formatPrice(course.price)}
                </span>
              </div>
              <div className="absolute bottom-4 left-4 flex flex-wrap gap-2 text-white">
                <span className="px-2.5 py-1 text-[10px] font-bold rounded bg-black/50 backdrop-blur-md border border-white/20 uppercase tracking-widest">{course.category || 'General'}</span>
                <span className={`px-2.5 py-1 text-[10px] font-bold rounded backdrop-blur-md border ${course.difficulty === 'advanced' ? 'bg-rose-500/80 border-rose-400' : course.difficulty === 'intermediate' ? 'bg-amber-500/80 border-amber-400' : 'bg-emerald-500/80 border-emerald-400'} uppercase tracking-widest`}>{course.difficulty}</span>
              </div>
            </div>

            {/* Card Body */}
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-start justify-between gap-2 mb-3">
                <p className="text-xs font-bold tracking-wider uppercase text-indigo-500 dark:text-indigo-400">{course.category || 'General'}</p>
                <p className="text-xs text-[var(--color-text-muted)] font-mono">{course.courseCode}</p>
              </div>
              
              <h3 className="font-extrabold text-xl mb-3 leading-snug group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2" style={{ color: 'var(--text-heading)' }}>
                {course.title}
              </h3>
              
              <p className="text-sm leading-relaxed text-[var(--color-text-body)] line-clamp-3 mb-6 flex-1">
                {course.description}
              </p>
              
              <div className="mt-auto pt-4 flex items-center justify-between border-t" style={{ borderColor: 'var(--border-color)' }}>
                <div className="flex items-center gap-2 text-sm text-[var(--color-text-secondary)] font-medium">
                  <span>{course.lessons?.length || 0} Lessons</span>
                </div>
                <button onClick={() => enroll(course._id, course.isFree)} className="btn-primary !py-2.5 !px-6 !text-sm !rounded-lg !shadow-none hover:!shadow-lg">
                  {course.isFree ? 'Enroll Now' : `Buy ${formatPrice(course.price)}`}
                </button>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {filtered.length === 0 && (
        <div className="card text-center py-12">
          <p className="text-4xl mb-3">🔍</p>
          <p className="font-bold">No courses found</p>
          <p className="text-sm text-[var(--color-text-secondary)]">Try adjusting your search or filters</p>
        </div>
      )}
    </div>
  );
};

export default Courses;
