import { Link } from 'react-router-dom';
import { FiGithub, FiMail, FiHeart } from 'react-icons/fi';

const Footer = () => (
  <footer className="section-bg-alt" style={{ borderTop: '1px solid var(--border-color)' }} role="contentinfo">
    <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-10 lg:gap-16">
        {/* Brand */}
        <div className="md:col-span-1">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-sm">S</div>
            <span className="text-lg font-bold gradient-text">SmartTutor AI</span>
          </div>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-secondary)' }}>
            Enterprise AI-Powered Personalized Learning Platform. Empowering education through intelligent technology.
          </p>
        </div>

        {/* Links */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-5" style={{ color: 'var(--text-muted)' }}>Platform</h4>
          <ul className="space-y-3">
            <li><Link to="/login" className="text-sm font-medium transition-colors hover:text-[#5B4BD8]" style={{ color: 'var(--text-secondary)' }}>Login</Link></li>
            <li><Link to="/register" className="text-sm font-medium transition-colors hover:text-[#5B4BD8]" style={{ color: 'var(--text-secondary)' }}>Register</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-5" style={{ color: 'var(--text-muted)' }}>Features</h4>
          <ul className="space-y-3">
            {['AI Learning', 'Live Classes', 'Quizzes', 'Progress Tracking'].map(t => (
              <li key={t} className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{t}</li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-bold uppercase tracking-[0.15em] mb-5" style={{ color: 'var(--text-muted)' }}>Standards</h4>
          <ul className="space-y-3">
            {['WCAG 2.1 Compliant', 'ISO 9241', 'Enterprise Security', 'GDPR Ready'].map(t => (
              <li key={t} className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4" style={{ borderTop: '1px solid var(--border-color)' }}>
        <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} SmartTutor AI. All rights reserved.
        </p>
        <p className="text-sm flex items-center gap-1.5" style={{ color: 'var(--text-muted)' }}>
          Built with <FiHeart size={14} color="#EF4444" /> for education
        </p>
      </div>
    </div>
  </footer>
);

export default Footer;
