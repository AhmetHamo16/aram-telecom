import React, { useEffect, useState } from 'react';
import useAuthStore from '../../store/authStore';
import useLangStore from '../../store/useLangStore';
import { userService } from '../../services/userService';
import { apiErrorMessage } from '../../utils/apiErrors';

const COPY = {
  ar: {
    roles: { admin: 'مدير', cashier: 'كاشير' }, joined: 'تاريخ الانضمام', editProfile: 'تعديل الملف الشخصي',
    fullName: 'الاسم الكامل', email: 'البريد الإلكتروني', changePassword: 'تغيير كلمة المرور',
    current: 'كلمة المرور الحالية', next: 'كلمة المرور الجديدة', confirm: 'تأكيد كلمة المرور الجديدة',
    save: 'حفظ التغييرات', saving: 'جارٍ الحفظ...', mismatch: 'كلمتا المرور الجديدتان غير متطابقتين',
    currentRequired: 'أدخل كلمة المرور الحالية لتعيين كلمة مرور جديدة', tooShort: 'كلمة المرور الجديدة يجب أن تكون 10 أحرف على الأقل',
    saved: 'تم تحديث الملف الشخصي بنجاح', failed: 'تعذّر تحديث الملف الشخصي',
  },
  en: {
    roles: { admin: 'Admin', cashier: 'Cashier' }, joined: 'Joined', editProfile: 'Edit profile',
    fullName: 'Full name', email: 'Email address', changePassword: 'Change password',
    current: 'Current password', next: 'New password', confirm: 'Confirm new password',
    save: 'Save changes', saving: 'Saving...', mismatch: 'New passwords do not match',
    currentRequired: 'Enter your current password to set a new one', tooShort: 'The new password must be at least 10 characters',
    saved: 'Profile updated successfully', failed: 'Could not update the profile',
  },
  tr: {
    roles: { admin: 'Yönetici', cashier: 'Kasiyer' }, joined: 'Katılım', editProfile: 'Profili düzenle',
    fullName: 'Ad soyad', email: 'E-posta adresi', changePassword: 'Şifreyi değiştir',
    current: 'Mevcut şifre', next: 'Yeni şifre', confirm: 'Yeni şifreyi onayla',
    save: 'Değişiklikleri kaydet', saving: 'Kaydediliyor...', mismatch: 'Yeni şifreler eşleşmiyor',
    currentRequired: 'Yeni şifre için mevcut şifrenizi girin', tooShort: 'Yeni şifre en az 10 karakter olmalı',
    saved: 'Profil güncellendi', failed: 'Profil güncellenemedi',
  },
};

const inputClass = 'w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black rounded';

const AdminProfile = () => {
  const { user } = useAuthStore();
  const { language } = useLangStore();
  const t = COPY[language] || COPY.en;

  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [joinedAt, setJoinedAt] = useState(user?.createdAt || null);

  // The login response has no join date, so it is read from the profile.
  useEffect(() => {
    let alive = true;
    userService.getProfile().then((res) => { if (alive) setJoinedAt((res?.data || res)?.createdAt || null); }).catch(() => {});
    return () => { alive = false; };
  }, []);

  const handleChange = (e) => setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (formData.newPassword) {
      if (formData.newPassword !== formData.confirmPassword) return setError(t.mismatch);
      if (formData.newPassword.length < 10) return setError(t.tooShort);
      if (!formData.currentPassword) return setError(t.currentRequired);
    }

    try {
      setLoading(true);
      if (formData.newPassword) {
        await userService.changePassword({ currentPassword: formData.currentPassword, newPassword: formData.newPassword });
      }
      await userService.updateProfile({ name: formData.name, email: formData.email });
      useAuthStore.setState((state) => ({ user: state.user ? { ...state.user, name: formData.name, email: formData.email } : state.user }));
      setSuccess(t.saved);
      setFormData((prev) => ({ ...prev, currentPassword: '', newPassword: '', confirmPassword: '' }));
    } catch (err) {
      setError(apiErrorMessage(err, language, t.failed));
    } finally {
      setLoading(false);
    }
  };

  const joined = joinedAt ? new Date(joinedAt).toLocaleDateString(language === 'tr' ? 'tr-TR' : 'en-GB') : '—';

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded border border-gray-100 shadow-sm flex items-center gap-6">
        <div className="w-24 h-24 bg-[#0f2a4d] text-white rounded-full flex items-center justify-center text-4xl font-bold shadow-inner border-4 border-white ring-1 ring-gray-100">
          {user?.name?.charAt(0) || 'A'}
        </div>
        <div>
          <h2 className="text-2xl font-bold text-black">{user?.name}</h2>
          <p className="text-gray-500">{user?.email}</p>
          <div className="mt-2 flex flex-wrap gap-3">
            <span className="px-3 py-1 bg-[#0f2a4d] text-white text-xs font-bold rounded">{t.roles[user?.role] || user?.role}</span>
            <span className="px-3 py-1 bg-gray-100 text-gray-600 text-xs font-bold rounded border border-gray-200">{t.joined}: {joined}</span>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded border border-gray-100 shadow-sm">
        <h2 className="text-lg font-bold mb-6 border-b pb-2">{t.editProfile}</h2>
        {error && <div className="mb-4 bg-red-50 text-red-600 p-3 rounded text-sm border border-red-100" role="alert">{error}</div>}
        {success && <div className="mb-4 bg-green-50 text-green-700 p-3 rounded text-sm border border-green-100" role="status">{success}</div>}

        <form onSubmit={handleUpdateProfile} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <label className="block">
              <span className="block text-sm font-medium text-gray-700 mb-2">{t.fullName}</span>
              <input type="text" name="name" value={formData.name} onChange={handleChange} required className={inputClass} />
            </label>
            <label className="block">
              <span className="block text-sm font-medium text-gray-700 mb-2">{t.email}</span>
              <input type="email" name="email" value={formData.email} onChange={handleChange} required className={inputClass} />
            </label>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <h3 className="text-md font-medium mb-4">{t.changePassword}</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <label className="block">
                <span className="block text-sm font-medium text-gray-700 mb-2">{t.current}</span>
                <input type="password" name="currentPassword" autoComplete="current-password" value={formData.currentPassword} onChange={handleChange} className={inputClass} />
              </label>
              <label className="block">
                <span className="block text-sm font-medium text-gray-700 mb-2">{t.next}</span>
                <input type="password" name="newPassword" autoComplete="new-password" value={formData.newPassword} onChange={handleChange} className={inputClass} />
              </label>
              <label className="block">
                <span className="block text-sm font-medium text-gray-700 mb-2">{t.confirm}</span>
                <input type="password" name="confirmPassword" autoComplete="new-password" value={formData.confirmPassword} onChange={handleChange} className={inputClass} />
              </label>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <button type="submit" disabled={loading} className="bg-[#0f2a4d] text-white px-8 py-2 font-medium hover:bg-[#1d4f8f] transition-colors disabled:opacity-50 shadow-sm rounded">
              {loading ? t.saving : t.save}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AdminProfile;
