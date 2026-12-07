import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link } from 'react-router-dom';
import { authService } from '../../services/authService';
import useLangStore from '../../store/useLangStore';

const TEXT = {
  ar: { title: 'نسيت كلمة المرور', intro: 'اكتب بريدك الإلكتروني وسنرسل لك رابطًا لتعيين كلمة مرور جديدة.', email: 'البريد الإلكتروني', required: 'اكتب البريد الإلكتروني', invalid: 'البريد الإلكتروني غير صحيح', send: 'أرسل الرابط', sending: 'جارٍ الإرسال…', sent: 'إذا كان البريد مسجلًا لدينا فستصلك رسالة فيها الرابط.', error: 'حدث خطأ، حاول مرة أخرى.', back: 'العودة إلى تسجيل الدخول' },
  tr: { title: 'Şifremi unuttum', intro: 'E-posta adresinizi yazın, yeni şifre belirlemeniz için bir bağlantı gönderelim.', email: 'E-posta adresi', required: 'E-posta adresini yazın', invalid: 'Geçersiz e-posta adresi', send: 'Bağlantıyı gönder', sending: 'Gönderiliyor…', sent: 'Bu adres kayıtlıysa bağlantıyı içeren bir e-posta alacaksınız.', error: 'Bir hata oluştu, tekrar deneyin.', back: 'Girişe dön' },
  en: { title: 'Forgot password', intro: 'Enter your email and we will send you a link to set a new password.', email: 'Email address', required: 'Enter your email', invalid: 'Invalid email address', send: 'Send link', sending: 'Sending…', sent: 'If this email is registered, you will receive a message with the link.', error: 'Something went wrong, please try again.', back: 'Back to sign in' },
};

const ForgotPassword = () => {
  const language = useLangStore((state) => state.language);
  const t = TEXT[language] || TEXT.ar;
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const onSubmit = async (data) => {
    setLoading(true);
    setMessage('');
    setErrorMsg('');
    try {
      await authService.forgotPassword(data.email.trim().toLowerCase());
      setMessage(t.sent);
    } catch {
      setErrorMsg(t.error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[70vh] flex-col justify-center bg-[#f4f8fd] px-4 py-16">
      <div className="mx-auto w-full max-w-md rounded-[1.5rem] border border-[#cadcf0] bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-[#112748]">{t.title}</h1>
        <p className="mt-2 text-sm leading-7 text-[#3d5f8f]">{t.intro}</p>
        <form className="mt-6 space-y-5" onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-semibold text-[#112748]">{t.email}</label>
            <input
              id="email"
              type="email"
              dir="ltr"
              autoComplete="email"
              {...register('email', { required: t.required, pattern: { value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i, message: t.invalid } })}
              className={`w-full rounded-xl border p-3 text-[#112748] outline-none ${errors.email ? 'border-red-500' : 'border-[#cadcf0] focus:border-[#235397]'}`}
            />
            {errors.email && <p className="mt-1 text-sm text-red-600">{errors.email.message}</p>}
          </div>
          {message && <p className="rounded-xl bg-green-50 p-3 text-center text-sm text-green-800">{message}</p>}
          {errorMsg && <p className="rounded-xl bg-red-50 p-3 text-center text-sm text-red-700">{errorMsg}</p>}
          <button type="submit" disabled={loading} className="w-full rounded-full bg-[#112748] py-3.5 text-sm font-semibold text-white hover:bg-[#235397] disabled:opacity-50">
            {loading ? t.sending : t.send}
          </button>
        </form>
        <Link to="/login" className="mt-6 block text-center text-sm font-semibold text-[#235397]">{t.back}</Link>
      </div>
    </div>
  );
};

export default ForgotPassword;
