import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import MainLayout from './layouts/MainLayout';
import DashboardLayout from './layouts/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

/* Public Pages */
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';

/* Student Pages */
import StudentDashboard from './pages/student/Dashboard';
import StudentCourses from './pages/student/Courses';
import LessonViewer from './pages/student/LessonViewer';
import QuizPage from './pages/student/QuizPage';
import Progress from './pages/student/Progress';
import Leaderboard from './pages/student/Leaderboard';
import Profile from './pages/student/Profile';
import LiveClasses from './pages/student/LiveClasses';
import AISuggestions from './pages/student/AISuggestions';
import MyCourses from './pages/student/MyCourses';

/* Teacher Pages */
import TeacherDashboard from './pages/teacher/Dashboard';
import CreateLesson from './pages/teacher/CreateLesson';
import CreateQuiz from './pages/teacher/CreateQuiz';
import { ManageCourses as TeacherManageCourses, StudentAnalytics, TeacherLiveClass } from './pages/teacher/TeacherPages';

/* Admin Pages */
import AdminDashboard from './pages/admin/Dashboard';
import ManagePosters from './pages/admin/ManagePosters';
import { ManageUsers, ManageCourses as AdminManageCourses, AssignTeachers, AdminAnalytics } from './pages/admin/AdminPages';

const App = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="spinner mx-auto mb-4"></div>
          <p className="text-[var(--color-text-secondary)]">Loading SmartTutor AI...</p>
        </div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
      </Route>
      <Route path="/login" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student'} /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to={user.role === 'admin' ? '/admin' : user.role === 'teacher' ? '/teacher' : '/student'} /> : <Register />} />

      {/* Student Routes */}
      <Route element={<ProtectedRoute roles={['student']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/student" element={<StudentDashboard />} />
        <Route path="/student/courses" element={<StudentCourses />} />
        <Route path="/student/my-courses" element={<MyCourses />} />
        <Route path="/student/ai-suggestions" element={<AISuggestions />} />
        <Route path="/student/course/:courseId" element={<LessonViewer />} />
        <Route path="/student/course/:courseId/lesson/:lessonId" element={<LessonViewer />} />
        <Route path="/student/quiz/:quizId" element={<QuizPage />} />
        <Route path="/student/progress" element={<Progress />} />
        <Route path="/student/leaderboard" element={<Leaderboard />} />
        <Route path="/student/profile" element={<Profile />} />
        <Route path="/student/live-classes" element={<LiveClasses />} />
      </Route>

      {/* Teacher Routes */}
      <Route element={<ProtectedRoute roles={['teacher']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/teacher" element={<TeacherDashboard />} />
        <Route path="/teacher/courses" element={<TeacherManageCourses />} />
        <Route path="/teacher/create-lesson" element={<CreateLesson />} />
        <Route path="/teacher/create-quiz" element={<CreateQuiz />} />
        <Route path="/teacher/analytics" element={<StudentAnalytics />} />
        <Route path="/teacher/live-class" element={<TeacherLiveClass />} />
      </Route>

      {/* Admin Routes */}
      <Route element={<ProtectedRoute roles={['admin']}><DashboardLayout /></ProtectedRoute>}>
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/admin/users" element={<ManageUsers />} />
        <Route path="/admin/courses" element={<AdminManageCourses />} />
        <Route path="/admin/assign-teachers" element={<AssignTeachers />} />
        <Route path="/admin/analytics" element={<AdminAnalytics />} />
        <Route path="/admin/posters" element={<ManagePosters />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default App;
