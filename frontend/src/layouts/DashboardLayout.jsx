import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import AIChatbot from '../components/chat/AIChatbot';
import DarkModeToggle from '../components/DarkModeToggle';
import { FiHome, FiBook, FiBarChart2, FiAward, FiUsers, FiSettings, FiLogOut, FiMenu, FiVideo, FiHelpCircle, FiImage, FiCpu } from 'react-icons/fi';
import { useState } from 'react';
import { Toaster } from 'react-hot-toast';
import { getInitials } from '../utils/helpers';

const DashboardLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/'); };

  const studentLinks = [
    { to: '/student', icon: <FiHome />, label: 'Dashboard', end: true },
    { to: '/student/my-courses', icon: <FiBook />, label: 'My Courses' },
    { to: '/student/courses', icon: <FiBook />, label: 'Course Library' },
    { to: '/student/ai-suggestions', icon: <FiCpu />, label: 'AI Suggestions' },
    { to: '/student/progress', icon: <FiBarChart2 />, label: 'Progress' },
    { to: '/student/leaderboard', icon: <FiAward />, label: 'Leaderboard' },
    { to: '/student/live-classes', icon: <FiVideo />, label: 'Live Classes' },
    { to: '/student/profile', icon: <FiSettings />, label: 'Profile' }
  ];

  const teacherLinks = [
    { to: '/teacher', icon: <FiHome />, label: 'Dashboard', end: true },
    { to: '/teacher/courses', icon: <FiBook />, label: 'My Courses' },
    { to: '/teacher/create-lesson', icon: <FiHelpCircle />, label: 'Create Lesson' },
    { to: '/teacher/create-quiz', icon: <FiBarChart2 />, label: 'Create Quiz' },
    { to: '/teacher/analytics', icon: <FiBarChart2 />, label: 'Analytics' },
    { to: '/teacher/live-class', icon: <FiVideo />, label: 'Live Classes' },
  ];

  const adminLinks = [
    { to: '/admin', icon: <FiHome />, label: 'Dashboard', end: true },
    { to: '/admin/users', icon: <FiUsers />, label: 'Manage Users' },
    { to: '/admin/courses', icon: <FiBook />, label: 'Manage Courses' },
    { to: '/admin/assign-teachers', icon: <FiSettings />, label: 'Assign Teachers' },
    { to: '/admin/posters', icon: <FiImage />, label: 'Manage Posters' },
    { to: '/admin/analytics', icon: <FiBarChart2 />, label: 'Analytics' },
  ];

  const links = user?.role === 'admin' ? adminLinks : user?.role === 'teacher' ? teacherLinks : studentLinks;

  return (
    <div className="min-h-screen flex">
      <Toaster position="top-right" toastOptions={{ style: { fontFamily: '"Times New Roman", serif', borderRadius: '12px' }, duration: 4000 }} />

      {/* Sidebar */}
      <aside
        className={`fixed md:sticky top-0 left-0 h-screen w-64 border-r border-[var(--color-border)] dark:border-[var(--color-border-dark)] bg-[var(--color-surface)] dark:bg-[var(--color-surface-dark)] z-30 transition-transform duration-300 flex flex-col ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}
        role="navigation"
        aria-label="Dashboard sidebar"
      >
        <div className="p-5 border-b border-[var(--color-border)] dark:border-[var(--color-border-dark)]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center text-white font-bold shadow-lg">S</div>
            <div>
              <h2 className="font-bold text-sm gradient-text">SmartTutor AI</h2>
              <p className="text-xs text-[var(--color-text-secondary)] capitalize">{user?.role} Panel</p>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {links.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${isActive
                  ? 'gradient-primary text-white shadow-md'
                  : 'text-[var(--color-text-secondary)] hover:bg-[#f1f5f9] dark:hover:bg-[#1e293b]'}`
              }
            >
              {link.icon}
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-[var(--color-border)] dark:border-[var(--color-border-dark)] space-y-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full gradient-primary flex items-center justify-center text-white text-xs font-bold">
              {user?.profileImage ? <img src={user.profileImage} alt="" className="w-full h-full rounded-full object-cover" /> : getInitials(user?.name)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold truncate">{user?.name}</p>
              <p className="text-xs text-[var(--color-text-secondary)] truncate">{user?.uniqueUserID}</p>
            </div>
          </div>
          <div className="flex items-center justify-between">
            <DarkModeToggle />
            <button onClick={handleLogout} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-red-500 hover:bg-red-50 dark:hover:bg-red-950 transition-colors" aria-label="Logout">
              <FiLogOut size={16} /> Logout
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 bg-black/50 z-20 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main content */}
      <div className="flex-1 min-w-0">
        <div className="md:hidden sticky top-0 z-10 p-3 border-b border-[var(--color-border)] dark:border-[var(--color-border-dark)] bg-[var(--color-surface)] dark:bg-[var(--color-surface-dark)]">
          <button onClick={() => setSidebarOpen(true)} className="p-2 rounded-lg hover:bg-[#f1f5f9] dark:hover:bg-[#1e293b]" aria-label="Open menu">
            <FiMenu size={22} />
          </button>
        </div>
        <div className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </div>
      </div>

      {/* AI Chatbot */}
      {user?.role !== 'admin' && <AIChatbot />}
    </div>
  );
};

export default DashboardLayout;
