import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API from '../../api/axios';
import toast from 'react-hot-toast';
import { getInitials } from '../../utils/helpers';
import { FiCamera, FiSave } from 'react-icons/fi';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [lang, setLang] = useState(user?.preferredLanguage || 'en');
  const [uploading, setUploading] = useState(false);

  const save = async () => {
    try {
      const { data } = await API.put('/auth/profile', { name, preferredLanguage: lang });
      updateUser(data.data);
      toast.success('Profile updated!');
    } catch { toast.error('Failed to update profile'); }
  };

  const uploadAvatar = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const { data } = await API.post('/auth/upload-avatar', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      updateUser({ ...user, profileImage: data.data.profileImage });
      toast.success('Avatar updated!');
    } catch { toast.error('Upload failed'); }
    setUploading(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
      <h1 className="text-3xl font-bold">My Profile</h1>
      <div className="card">
        <div className="flex items-center gap-6 mb-8">
          <div className="relative">
            <div className="w-24 h-24 rounded-2xl gradient-primary flex items-center justify-center text-white text-3xl font-bold shadow-xl overflow-hidden">
              {user?.profileImage ? <img src={user.profileImage} className="w-full h-full object-cover" alt="Avatar" /> : getInitials(user?.name)}
            </div>
            <label className="absolute -bottom-2 -right-2 w-8 h-8 rounded-full bg-white dark:bg-[#1e293b] shadow-lg flex items-center justify-center cursor-pointer hover:scale-110 transition-transform">
              <FiCamera size={14} />
              <input type="file" accept="image/*" onChange={uploadAvatar} className="hidden" aria-label="Upload avatar" />
            </label>
          </div>
          <div>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <p className="text-sm text-[var(--color-text-secondary)]">{user?.email}</p>
            <p className="text-xs font-mono mt-1 badge badge-rare">{user?.uniqueUserID}</p>
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold mb-2">Full Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold mb-2">Preferred Language</label>
            <select value={lang} onChange={e => setLang(e.target.value)} className="input-field">
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="te">తెలుగు (Telugu)</option>
              <option value="ta">தமிழ் (Tamil)</option>
              <option value="bn">বাংলা (Bengali)</option>
            </select>
          </div>
          <button onClick={save} className="btn-primary flex items-center gap-2"><FiSave /> Save Changes</button>
        </div>

        <div className="mt-8 pt-6 border-t border-[var(--color-border)] dark:border-[var(--color-border-dark)]">
          <h3 className="font-bold mb-3">Stats</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="card !p-3 text-center"><p className="text-lg font-bold gradient-text">{user?.progressData?.totalXP || 0}</p><p className="text-xs text-[var(--color-text-secondary)]">Total XP</p></div>
            <div className="card !p-3 text-center"><p className="text-lg font-bold">{user?.progressData?.streak || 0}🔥</p><p className="text-xs text-[var(--color-text-secondary)]">Streak</p></div>
            <div className="card !p-3 text-center"><p className="text-lg font-bold">{user?.progressData?.lessonsCompleted || 0}</p><p className="text-xs text-[var(--color-text-secondary)]">Lessons</p></div>
            <div className="card !p-3 text-center"><p className="text-lg font-bold">{user?.progressData?.quizzesCompleted || 0}</p><p className="text-xs text-[var(--color-text-secondary)]">Quizzes</p></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;
