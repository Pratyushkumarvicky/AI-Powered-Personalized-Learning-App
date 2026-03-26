import { Outlet } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import AIChatbot from '../components/chat/AIChatbot';
import { Toaster } from 'react-hot-toast';

const MainLayout = () => (
  <div className="min-h-screen flex flex-col">
    <Toaster position="top-right" toastOptions={{ style: { fontFamily: '"Times New Roman", serif', borderRadius: '14px', fontSize: '15px', padding: '14px 20px' }, duration: 4000 }} />
    <Header />
    <main className="flex-1 pt-20" id="main-content" role="main">
      <Outlet />
    </main>
    <Footer />
    <AIChatbot />
  </div>
);

export default MainLayout;
