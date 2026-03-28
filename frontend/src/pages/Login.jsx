import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('🚀 Form submitted - handleSubmit called');
    console.log('📡 API URL:', import.meta.env.VITE_API_URL);
    setLoading(true);
    try {
      console.log('📤 Calling login function...');
      const user = await login(form.email, form.password);
      console.log('✅ Login successful, user:', user);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'admin') navigate('/admin');
      else if (user.role === 'teacher') navigate('/teacher');
      else navigate('/student');
    } catch (error) {
      console.error('❌ Login failed:', error);
      toast.error(error.response?.data?.message || 'Login failed. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex" style={{ background: 'linear-gradient(160deg, #0F172A 0%, #1E1B4B 50%, #312E81 100%)' }}>
      {/* Left Panel — Branding */}
      <div className="hidden lg:flex flex-1 items-center justify-center p-16">
        <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="max-w-md">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-14 h-14 rounded-2xl gradient-primary flex items-center justify-center text-white text-2xl font-bold shadow-xl">S</div>
            <span className="text-2xl font-bold text-white">SmartTutor AI</span>
          </div>

          <h1 className="text-5xl font-extrabold text-white leading-tight mb-5">
            Welcome Back
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              to Learning
            </span>
          </h1>

          <p className="text-lg text-indigo-200/70 leading-relaxed mb-10">
            Continue your personalized learning journey with AI-powered education, adaptive quizzes, and live mentorship.
          </p>

          <div className="space-y-4">
            {[
              { emoji: '🎯', text: 'Personalized AI-Powered Lessons' },
              { emoji: '📊', text: 'Track Your Progress & Analytics' },
              { emoji: '🏆', text: 'Earn Badges & Climb Leaderboard' }
            ].map((item, i) => (
              <div key={i} className="flex items-center gap-4 text-indigo-200/80">
                <span className="text-2xl">{item.emoji}</span>
                <span className="text-base font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Right Panel — Form */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }} className="w-full max-w-[440px]">
          <div className="card-elevated !rounded-3xl !p-10" style={{ background: 'var(--bg-card)', boxShadow: '0 30px 70px rgba(0,0,0,0.3)' }}>
            {/* Mobile logo */}
            <div className="lg:hidden flex items-center gap-3 mb-8">
              <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center text-white text-lg font-bold">S</div>
              <span className="text-lg font-bold gradient-text">SmartTutor AI</span>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-extrabold mb-2">Sign In</h2>
              <p className="text-[15px] text-muted">Enter your credentials to continue learning</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="login-email" className="block text-sm font-bold mb-2" style={{ color: 'var(--text-heading)' }}>Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                  <input
                    id="login-email" type="email" value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    className="input-field !pl-12"
                    placeholder="you@example.com"
                    required autoComplete="email"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="login-password" className="block text-sm font-bold mb-2" style={{ color: 'var(--text-heading)' }}>Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                  <input
                    id="login-password" type={showPw ? 'text' : 'password'} value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    className="input-field !pl-12 !pr-12"
                    placeholder="••••••••"
                    required autoComplete="current-password"
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded transition-colors"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full !py-4 !rounded-xl !text-[16px] disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="spinner !w-5 !h-5 !border-2 !border-white/30 !border-t-white"></div>
                    Signing in...
                  </span>
                ) : (
                  <>Sign In <FiArrowRight size={18} /></>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 text-center" style={{ borderTop: '1px solid var(--border-color)' }}>
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                Don't have an account?{' '}
                <Link to="/register" className="font-bold hover:underline" style={{ color: '#5B4BD8' }}>Create Account</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
