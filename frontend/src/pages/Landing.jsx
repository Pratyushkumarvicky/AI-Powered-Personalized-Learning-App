import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FiZap, FiBookOpen, FiAward, FiVideo, FiGlobe, FiShield, FiTrendingUp, FiCpu, FiArrowRight, FiCheck, FiUsers, FiMessageCircle } from 'react-icons/fi';

const fadeUp = { hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0 } };

const features = [
  { icon: <FiCpu size={28} />, title: 'AI-Powered Learning', desc: 'Personalized recommendations powered by Google Gemini AI that adapt to your unique learning style and pace.', color: '#5B4BD8' },
  { icon: <FiBookOpen size={28} />, title: 'Rich Course Library', desc: 'Diverse library of courses with video lessons, rich text content, and interactive quizzes designed by experts.', color: '#A855F7' },
  { icon: <FiVideo size={28} />, title: 'Live Video Classes', desc: 'Join real-time video sessions with teachers using enterprise-grade Jitsi video conferencing built right in.', color: '#06B6D4' },
  { icon: <FiTrendingUp size={28} />, title: 'Adaptive Learning', desc: 'Smart engine adjusts difficulty based on your quiz scores, engagement, and learning patterns dynamically.', color: '#10B981' },
  { icon: <FiAward size={28} />, title: 'Gamification System', desc: 'Earn XP points, unlock badges, climb the leaderboard, maintain streaks, and compete with peers.', color: '#F59E0B' },
  { icon: <FiGlobe size={28} />, title: 'Multilingual Support', desc: 'Learn in English, Hindi, Telugu, Tamil, or Bengali — switch languages anytime with AI translations.', color: '#EF4444' },
];

const Landing = () => {
  return (
    <div>
      {/* ═══════ HERO ═══════ */}
      <section className="relative overflow-hidden" style={{ background: 'linear-gradient(160deg, #0F172A 0%, #1E1B4B 45%, #312E81 100%)' }}>
        {/* Background orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute top-[-10%] right-[-5%] w-[600px] h-[600px] bg-purple-500/15 rounded-full blur-[140px]"></div>
          <div className="absolute bottom-[-15%] left-[-5%] w-[500px] h-[500px] bg-indigo-500/15 rounded-full blur-[140px]"></div>
        </div>

        <div className="relative max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 pt-32 pb-24 lg:pt-40 lg:pb-32">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            {/* Left: Text content */}
            <motion.div initial="hidden" animate="visible" variants={fadeUp} transition={{ duration: 0.7 }}>
              <div className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-white/15 bg-white/5 text-indigo-300 text-sm font-semibold mb-8">
                <FiZap size={14} /> #1 AI Learning Platform in India
              </div>

              <h1 className="text-[3.2rem] sm:text-[3.8rem] lg:text-[4.2rem] font-extrabold text-white leading-[1.1] tracking-tight mb-6">
                Learn Smarter,
                <br />
                <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                  Grow Faster
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-indigo-200/80 max-w-lg mb-10 leading-relaxed">
                Experience AI-powered personalized education with adaptive quizzes,
                live video classes, and real-time mentorship — all in one platform.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to="/register" className="btn-primary !py-4 !px-10 !text-lg !rounded-xl" style={{ background: 'linear-gradient(135deg, #5B4BD8 0%, #7C3AED 100%)' }}>
                  Start Learning Free <FiArrowRight size={20} />
                </Link>
                <Link to="/login" className="btn-secondary !py-4 !px-10 !text-lg !rounded-xl !border-white/25 !text-white hover:!bg-white/10">
                  Login to Platform
                </Link>
              </div>

              {/* Trust indicators */}
              <div className="flex items-center gap-8 text-indigo-300/80 flex-wrap">
                <div className="flex items-center gap-2"><FiCheck size={18} className="text-emerald-400" /> <span className="text-sm font-medium">100% Free to Start</span></div>
                <div className="flex items-center gap-2"><FiCheck size={18} className="text-emerald-400" /> <span className="text-sm font-medium">AI Chat Support</span></div>
                <div className="flex items-center gap-2"><FiCheck size={18} className="text-emerald-400" /> <span className="text-sm font-medium">No Credit Card</span></div>
              </div>
            </motion.div>

            {/* Right: Stats Cards */}
            <motion.div initial={{ opacity: 0, x: 40 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="hidden lg:block">
              <div className="grid grid-cols-2 gap-5">
                {[
                  { n: '10K+', l: 'Active Students', emoji: '🎓', bg: 'from-indigo-500/20 to-purple-500/20' },
                  { n: '500+', l: 'Expert Courses', emoji: '📚', bg: 'from-cyan-500/20 to-blue-500/20' },
                  { n: '50+', l: 'Expert Teachers', emoji: '👨‍🏫', bg: 'from-emerald-500/20 to-teal-500/20' },
                  { n: '99%', l: 'Satisfaction Rate', emoji: '⭐', bg: 'from-amber-500/20 to-orange-500/20' }
                ].map((s, i) => (
                  <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                    className={`p-6 rounded-2xl border border-white/10 bg-gradient-to-br ${s.bg} backdrop-blur-sm`}
                  >
                    <span className="text-3xl mb-3 block">{s.emoji}</span>
                    <p className="text-3xl font-extrabold text-white mb-1">{s.n}</p>
                    <p className="text-sm text-indigo-300/70 font-medium">{s.l}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Mobile stats row */}
          <div className="lg:hidden grid grid-cols-3 gap-4 mt-12">
            {[{ n: '10K+', l: 'Students' }, { n: '500+', l: 'Courses' }, { n: '99%', l: 'Satisfaction' }].map((s, i) => (
              <div key={i} className="text-center p-4 rounded-xl border border-white/10 bg-white/5">
                <p className="text-2xl font-extrabold text-white">{s.n}</p>
                <p className="text-xs text-indigo-300/70">{s.l}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ FEATURES ═══════ */}
      <section className="py-24 lg:py-32 px-6 sm:px-8 section-bg" id="features">
        <div className="max-w-7xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ duration: 0.6 }}
            className="text-center max-w-2xl mx-auto mb-16 lg:mb-20"
          >
            <span className="badge badge-epic text-sm mb-5 inline-block">🚀 Platform Features</span>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-5">
              Everything You Need to
              <br />
              <span className="gradient-text">Excel in Learning</span>
            </h2>
            <p className="text-lg text-muted leading-relaxed">
              Built with cutting-edge AI technology to deliver the most personalized
              and effective learning experience possible.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {features.map((f, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.08 }}
                className="card-elevated group cursor-default"
              >
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-white mb-5 group-hover:scale-110 transition-transform duration-300"
                  style={{ background: f.color, boxShadow: `0 8px 20px ${f.color}30` }}
                >
                  {f.icon}
                </div>
                <h3 className="text-xl font-bold mb-3">{f.title}</h3>
                <p className="text-[15px] text-muted leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ HOW IT WORKS ═══════ */}
      <section className="py-24 lg:py-32 px-6 sm:px-8 section-bg-alt">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center max-w-2xl mx-auto mb-16 lg:mb-20"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-5">
              Get Started in <span className="gradient-text">3 Easy Steps</span>
            </h2>
            <p className="text-lg text-muted">Start learning in under 2 minutes — completely free</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[
              { step: '01', title: 'Create Your Account', desc: 'Sign up free as a student or teacher. Set your preferred language and learning interests.', emoji: '🚀', color: '#5B4BD8' },
              { step: '02', title: 'Explore & Enroll', desc: 'Browse the course library, preview content, and enroll for free or via secure Razorpay payments.', emoji: '📖', color: '#A855F7' },
              { step: '03', title: 'Learn & Achieve', desc: 'Take lessons, ace adaptive quizzes, earn XP and badges, join live classes, and track your daily progress.', emoji: '🏆', color: '#10B981' }
            ].map((item, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.12 }}
                className="card-elevated relative text-center"
              >
                {/* Step number */}
                <div className="absolute -top-5 left-1/2 -translate-x-1/2 w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-bold"
                  style={{ background: item.color }}
                >
                  {item.step}
                </div>
                <div className="text-5xl mb-5 mt-3">{item.emoji}</div>
                <h3 className="text-xl font-bold mb-3">{item.title}</h3>
                <p className="text-[15px] text-muted leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ TESTIMONIALS / TRUST ═══════ */}
      <section className="py-24 lg:py-32 px-6 sm:px-8 section-bg">
        <div className="max-w-7xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}
            className="text-center max-w-2xl mx-auto mb-16"
          >
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-5">
              Trusted by <span className="gradient-text">Learners & Educators</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              { name: 'Rahul Sharma', role: 'B.Tech Student', quote: 'SmartTutor AI\'s adaptive quizzes helped me understand complex topics I struggled with for months.', rating: 5 },
              { name: 'Priya Nair', role: 'Physics Teacher', quote: 'The live class feature and analytics dashboard make teaching so much more effective and organized.', rating: 5 },
              { name: 'Amit Patel', role: 'JEE Aspirant', quote: 'The AI chatbot is like having a personal tutor available 24/7. My scores improved by 40% in just 2 months!', rating: 5 }
            ].map((t, i) => (
              <motion.div key={i} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.1 }}
                className="card-elevated"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(t.rating)].map((_, j) => <span key={j} className="text-amber-400 text-lg">★</span>)}
                </div>
                <p className="text-[15px] leading-relaxed mb-6" style={{ color: 'var(--text-body)' }}>"{t.quote}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full gradient-primary flex items-center justify-center text-white text-sm font-bold">
                    {t.name[0]}
                  </div>
                  <div>
                    <p className="font-bold text-sm" style={{ color: 'var(--text-heading)' }}>{t.name}</p>
                    <p className="text-xs text-muted">{t.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══════ CTA ═══════ */}
      <section className="py-24 lg:py-28 px-6 sm:px-8 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, #5B4BD8 0%, #7C3AED 50%, #4338CA 100%)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-0 left-0 w-[350px] h-[350px] bg-white/5 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-0 right-0 w-[350px] h-[350px] bg-purple-300/10 rounded-full blur-[100px]"></div>
        </div>

        <div className="relative max-w-3xl mx-auto text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp}>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white mb-6 leading-tight">
              Ready to Start Your
              <br />Learning Journey?
            </h2>
            <p className="text-lg sm:text-xl text-white/80 mb-10 max-w-xl mx-auto leading-relaxed">
              Join thousands who are already learning smarter with AI-powered education. Sign up for free today.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-5 mt-4">
              <Link to="/register" className="inline-flex items-center justify-center gap-3 px-14 py-5 rounded-2xl bg-white text-[#5B4BD8] font-bold text-xl hover:scale-105 transition-transform shadow-2xl shadow-black/20">
                Get Started Free <FiArrowRight size={22} />
              </Link>
              <Link to="/login" className="inline-flex items-center justify-center gap-3 px-14 py-5 rounded-2xl border-2 border-white/30 text-white font-bold text-xl hover:bg-white/10 transition-all">
                Login
              </Link>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Landing;
