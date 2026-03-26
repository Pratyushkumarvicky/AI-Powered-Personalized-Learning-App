import { useTheme } from '../context/ThemeContext';
import { FiSun, FiMoon } from 'react-icons/fi';

const DarkModeToggle = () => {
  const { dark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 hover:scale-110"
      style={{
        background: dark ? '#334155' : '#F5F3FF',
        border: `1px solid ${dark ? '#475569' : '#E5E7EB'}`
      }}
      aria-label={dark ? 'Switch to light mode' : 'Switch to dark mode'}
      title={dark ? 'Light Mode' : 'Dark Mode'}
    >
      {dark ? <FiSun size={18} color="#FDE68A" /> : <FiMoon size={18} color="#5B4BD8" />}
    </button>
  );
};

export default DarkModeToggle;
