import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import DarkModeToggle from '../components/DarkModeToggle';
import LanguageSelector from '../components/LanguageSelector';
import { FiMenu, FiX, FiLogOut } from 'react-icons/fi';
import { useState, useEffect } from 'react';
import { getInitials } from '../utils/helpers';

const Header = () => {
  const { user, logout } = useAuth();
  const { dark } = useTheme();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [lang, setLang] = useState(() => localStorage.getItem('smarttutor_lang') || user?.preferredLanguage || 'en');

  const handleLangChange = (code) => {
    setLang(code);
    localStorage.setItem('smarttutor_lang', code);
  };

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => { logout(); navigate('/'); };

  const getDashboardLink = () => {
    if (!user) return '/login';
    return user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student';
  };

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${scrolled ? 'py-2' : 'py-4'}`}
      style={{
        background: scrolled ? 'var(--header-bg)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        WebkitBackdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid var(--header-border)' : 'none'
      }}
      role="banner"
    >
      <nav className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 flex items-center justify-between" aria-label="Main navigation">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-3 group" aria-label="SmartTutor AI Home">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold text-lg shadow-lg group-hover:scale-105 transition-transform">S</div>
          <span className="text-lg font-bold gradient-text hidden sm:block">SmartTutor AI</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-3">
          <DarkModeToggle />
          <LanguageSelector currentLang={lang} onChange={handleLangChange} />
          <div className="w-px h-8 mx-1" style={{ background: 'var(--border-color)' }}></div>
          {user ? (
            <div className="flex items-center gap-3">
              <Link to={getDashboardLink()} className="btn-primary !py-2.5 !px-6 !text-sm !rounded-xl">Dashboard</Link>
              <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold shadow-sm">
                {user.profileImage ? <img src={user.profileImage} alt="" className="w-full h-full rounded-full object-cover" /> : getInitials(user.name)}
              </div>
              <button onClick={handleLogout} className="p-2 rounded-xl transition-colors hover:bg-red-50 dark:hover:bg-red-950" aria-label="Logout">
                <FiLogOut size={18} color="#ef4444" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <Link to="/login" className="text-sm font-bold px-5 py-2.5 rounded-xl transition-colors hover:bg-white/10" style={{ color: scrolled ? 'var(--text-heading)' : '#fff' }}>
                Login
              </Link>
              <Link to="/register" className="btn-primary !py-2.5 !px-6 !text-sm !rounded-xl">
                Get Started
              </Link>
            </div>
          )}
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-xl" aria-label="Toggle menu">
          {menuOpen
            ? <FiX size={24} color={scrolled ? 'var(--text-heading)' : '#fff'} />
            : <FiMenu size={24} color={scrolled ? 'var(--text-heading)' : '#fff'} />
          }
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden mx-4 mt-3 animate-fade-in card-elevated !p-5 space-y-4">
          <div className="flex items-center gap-3 pb-4" style={{ borderBottom: '1px solid var(--border-color)' }}>
            <DarkModeToggle />
            <LanguageSelector currentLang={lang} onChange={handleLangChange} />
          </div>
          {user ? (
            <>
              <Link to={getDashboardLink()} className="block w-full btn-primary text-center !text-base !rounded-xl" onClick={() => setMenuOpen(false)}>Dashboard</Link>
              <button onClick={handleLogout} className="w-full btn-secondary !text-base !rounded-xl !text-red-500 !border-red-500">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" className="block w-full btn-secondary text-center !text-base !rounded-xl" onClick={() => setMenuOpen(false)}>Login</Link>
              <Link to="/register" className="block w-full btn-primary text-center !text-base !rounded-xl" onClick={() => setMenuOpen(false)}>Get Started</Link>
            </>
          )}
        </div>
      )}
    </header>
  );
};

export default Header;
