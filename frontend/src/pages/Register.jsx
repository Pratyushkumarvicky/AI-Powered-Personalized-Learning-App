import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiUser, FiMail, FiLock, FiEye, FiEyeOff, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.password.length < 8) { toast.error('Password must be at least 8 characters'); return; }
    setLoading(true);
    try {
      const user = await register(form.name, form.email, form.password, form.role);
      toast.success(`Welcome, ${user.name}! Your ID: ${user.uniqueUserID}`);
      if (user.role === 'teacher') navigate('/teacher');
      else navigate('/student');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Registration failed.');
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
            Start Your
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Learning Journey
            </span>
          </h1>

          <p className="text-lg text-indigo-200/70 leading-relaxed mb-10">
            Create your free account and get instant access to AI-powered courses, adaptive quizzes, and live mentorship.
          </p>

          <div className="space-y-5">
            {[
              { emoji: '⚡', title: 'Instant Access', desc: 'Start learning in under 2 minutes' },
              { emoji: '🎓', title: 'Auto Unique ID', desc: 'Get your personal student/teacher ID' },
              { emoji: '🆓', title: '100% Free to Start', desc: 'No credit card required' }
            ].map((item, i) => (
              <div key={i} className="flex items-start gap-4">
                <span className="text-2xl mt-0.5">{item.emoji}</span>
                <div>
                  <p className="text-white font-bold text-base">{item.title}</p>
                  <p className="text-indigo-300/60 text-sm">{item.desc}</p>
                </div>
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
            <div className="lg:hidden flex items-center gap-3 mb-6">
              <div className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center text-white text-lg font-bold">S</div>
              <span className="text-lg font-bold gradient-text">SmartTutor AI</span>
            </div>

            <div className="mb-8">
              <h2 className="text-3xl font-extrabold mb-2">Create Account</h2>
              <p className="text-[15px] text-muted">Fill in your details to get started</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label htmlFor="reg-name" className="block text-sm font-bold mb-2" style={{ color: 'var(--text-heading)' }}>Full Name</label>
                <div className="relative">
                  <FiUser className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                  <input id="reg-name" type="text" value={form.name}
                    onChange={e => setForm({...form, name: e.target.value})}
                    className="input-field !pl-12" placeholder="Enter your full name" required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-email" className="block text-sm font-bold mb-2" style={{ color: 'var(--text-heading)' }}>Email Address</label>
                <div className="relative">
                  <FiMail className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                  <input id="reg-email" type="email" value={form.email}
                    onChange={e => setForm({...form, email: e.target.value})}
                    className="input-field !pl-12" placeholder="you@example.com" required
                  />
                </div>
              </div>

              <div>
                <label htmlFor="reg-password" className="block text-sm font-bold mb-2" style={{ color: 'var(--text-heading)' }}>Password</label>
                <div className="relative">
                  <FiLock className="absolute left-4 top-1/2 -translate-y-1/2" size={18} style={{ color: 'var(--text-muted)' }} />
                  <input id="reg-password" type={showPw ? 'text' : 'password'} value={form.password}
                    onChange={e => setForm({...form, password: e.target.value})}
                    className="input-field !pl-12 !pr-12" placeholder="Minimum 8 characters" required minLength={8}
                  />
                  <button type="button" onClick={() => setShowPw(!showPw)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded"
                    style={{ color: 'var(--text-muted)' }}
                    aria-label="Toggle password visibility"
                  >
                    {showPw ? <FiEyeOff size={18} /> : <FiEye size={18} />}
                  </button>
                </div>
              </div>

              {/* Role Selector */}
              <div>
                <label className="block text-sm font-bold mb-3" style={{ color: 'var(--text-heading)' }}>I want to join as</label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { role: 'student', emoji: '🎓', label: 'Student', desc: 'Learn & grow' },
                    { role: 'teacher', emoji: '👨‍🏫', label: 'Teacher', desc: 'Teach & inspire' }
                  ].map(r => (
                    <button key={r.role} type="button" onClick={() => setForm({...form, role: r.role})}
                      className="p-4 rounded-xl border-2 text-left transition-all duration-200"
                      style={{
                        borderColor: form.role === r.role ? '#5B4BD8' : 'var(--border-color)',
                        background: form.role === r.role ? 'rgba(91, 75, 216, 0.08)' : 'transparent'
                      }}
                    >
                      <span className="text-2xl block mb-1">{r.emoji}</span>
                      <span className="text-sm font-bold block" style={{ color: form.role === r.role ? '#5B4BD8' : 'var(--text-heading)' }}>{r.label}</span>
                      <span className="text-xs block" style={{ color: 'var(--text-muted)' }}>{r.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button type="submit" disabled={loading}
                className="btn-primary w-full !py-4 !rounded-xl !text-[16px] disabled:opacity-60"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <div className="spinner !w-5 !h-5 !border-2 !border-white/30 !border-t-white"></div>
                    Creating Account...
                  </span>
                ) : (
                  <>Create Account <FiArrowRight size={18} /></>
                )}
              </button>
            </form>

            <div className="mt-8 pt-6 text-center" style={{ borderTop: '1px solid var(--border-color)' }}>
              <p className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                Already have an account?{' '}
                <Link to="/login" className="font-bold hover:underline" style={{ color: '#5B4BD8' }}>Sign In</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
