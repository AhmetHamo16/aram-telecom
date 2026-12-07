import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { authService } from '../../services/authService';
import useLangStore from '../../store/useLangStore';

const TEXT = {
  ar: { title: 'كلمة مرور جديدة', intro: 'اكتب كلمة المرور الجديدة مرتين.', password: 'كلمة المرور الجديدة', confirm: 'تأكيد كلمة المرور', required: 'اكتب كلمة المرور', min: 'كلمة المرور 10 أحرف على الأقل', confirmRequired: 'أعد كتابة كلمة المرور', mismatch: 'كلمتا المرور غير متطابقتين', save: 'حفظ كلمة المرور', saving: 'جارٍ الحفظ…', done: 'تم تغيير كلمة المرور، يمكنك تسجيل الدخول الآن.', error: 'الرابط غير صالح أو انتهت مدته.', back: 'العودة إلى تسجيل الدخول' },
  tr: { title: 'Yeni şifre', intro: 'Yeni şifrenizi iki kez yazın.', password: 'Yeni şifre', confirm: 'Şifreyi tekrarla', required: 'Şifreyi yazın', min: 'Şifre en az 10 karakter olmalı', confirmRequired: 'Şifreyi tekrar yazın', mismatch: 'Şifreler eşleşmiyor', save: 'Şifreyi kaydet', saving: 'Kaydediliyor…', done: 'Şifreniz değişti, şimdi giriş yapabilirsiniz.', error: 'Bağlantı geçersiz veya süresi dolmuş.', back: 'Girişe dön' },
  en: { title: 'New password', intro: 'Type your new password twice.', password: 'New password', confirm: 'Confirm password', required: 'Enter a password', min: 'Password must be at least 10 characters', confirmRequired: 'Type the password again', mismatch: 'Passwords do not match', save: 'Save password', saving: 'Saving…', done: 'Password changed. You can sign in now.', error: 'This link is invalid or has expired.', back: 'Back to sign in' },
};

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();
  const language = useLangStore((state) => state.language);
  const t = TEXT[language] || TEXT.ar;
  const { register, handleSubmit, watch, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const passwordValue = watch('password', '');

  const onSubmit = async (data) => {
    setLoading(true);
    setMessage('');
    setErrorMsg('');
    try {
      await authService.resetPassword(token, data.password);
      setMessage(t.done);
      setTimeout(() => navigate('/login'), 1500);
    } catch {
      setErrorMsg(t.error);
    } finally {
      setLoading(false);
    }
  };

  const field = (hasError) => `w-full rounded-xl border p-3 text-[#112748] outline-none ${hasError ? 'border-red-500' : 'border-[#cadcf0] focus:border-[#235397]'}`;

  return (
    <div className="flex min-h-[70vh] flex-col justify-center bg-[#f4f8fd] px-4 py-16">
      <div className="mx-auto w-full max-w-md rounded-[1.5rem] border border-[#cadcf0] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-[#112748]">{t.title}</h1>
        <p className="mt-2 text-sm text-[#3d5f8f]">{t.intro}</p>
        <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-semibold text-[#112748]">{t.password}</label>
            <input id="password" type="password" autoComplete="new-password" {...register('password', { required: t.required, minLength: { value: 10, message: t.min } })} className={field(errors.password)} />
            {errors.password && <p className="mt-1 text-sm text-red-600">{errors.password.message}</p>}
          </div>
          <div>
            <label htmlFor="confirmPassword" className="mb-1 block text-sm font-semibold text-[#112748]">{t.confirm}</label>
            <input id="confirmPassword" type="password" autoComplete="new-password" {...register('confirmPassword', { required: t.confirmRequired, validate: (value) => value === passwordValue || t.mismatch })} className={field(errors.confirmPassword)} />
            {errors.confirmPassword && <p className="mt-1 text-sm text-red-600">{errors.confirmPassword.message}</p>}
          </div>
          {message && <p className="rounded-xl bg-green-50 p-3 text-center text-sm text-green-800">{message}</p>}
          {errorMsg && <p className="rounded-xl bg-red-50 p-3 text-center text-sm text-red-700">{errorMsg}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-full bg-[#112748] py-3.5 text-sm font-semibold text-white hover:bg-[#235397] disabled:opacity-50">
            {loading ? t.saving : t.save}
          </button>
        </form>
        <Link to="/login" className="mt-6 block text-center text-sm font-semibold text-[#235397]">{t.back}</Link>
      </div>
    </div>
  );
};

export default ResetPassword;
