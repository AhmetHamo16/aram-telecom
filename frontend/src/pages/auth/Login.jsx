import React, { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import useLangStore from '../../store/useLangStore';
import toast from 'react-hot-toast';

export default function Login() {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const login = useAuthStore((state) => state.login);
  const isLoading = useAuthStore((state) => state.isLoading);
  const authError = useAuthStore((state) => state.error);
  const language = useLangStore((state) => state.language);
  const redirectTo = location.state?.from;
  const isArabic = language === 'ar';

  const copy = useMemo(() => {
    const translations = {
      ar: {
        brand: 'ARAM',
        heroTitle: 'أهلًا بعودتك',
        heroDescription: 'سجّل الدخول لإدارة الطلبات، والوصول إلى لوحة التحكم، ومتابعة تجربة ARAM بسهولة.',
        heroTags: ['دخول آمن', 'دعم المتجر', 'وصول سريع للحساب'],
        mobileTitle: 'أهلًا بعودتك',
        mobileDescription: 'سجّل الدخول للوصول إلى حسابك في ARAM.',
        cardEyebrow: 'دخول الحساب',
        formTitle: 'تسجيل الدخول',
        formDescription: 'استخدم بريدك الإلكتروني وكلمة المرور للدخول إلى لوحة الأدمن أو الكاشير أو حساب العميل.',
        emailLabel: 'البريد الإلكتروني',
        passwordLabel: 'كلمة المرور',
        show: 'إظهار',
        hide: 'إخفاء',
        forgotPassword: 'نسيت كلمة المرور؟',
        submit: 'تسجيل الدخول',
        submitting: 'جارٍ تسجيل الدخول...',
        footerPrompt: 'ليس لديك حساب؟',
        footerAction: 'أنشئي حسابًا الآن',
        success: 'تم تسجيل الدخول بنجاح!',
        validation: {
          emailRequired: 'البريد الإلكتروني مطلوب',
          emailInvalid: 'البريد الإلكتروني غير صالح',
          passwordRequired: 'كلمة المرور مطلوبة',
          passwordMin: 'يجب أن تكون كلمة المرور 6 أحرف على الأقل',
        },
      },
      tr: {
        brand: 'ARAM',
        heroTitle: 'Tekrar Hos Geldiniz',
        heroDescription: 'Siparislerinizi yonetmek, panelinize ulasmak ve ARAM deneyimine kolayca devam etmek icin giris yapin.',
        heroTags: ['Güvenli giriş', 'Mağaza desteği', 'Hızlı hesap erişimi'],
        mobileTitle: 'Tekrar Hos Geldiniz',
        mobileDescription: 'ARAM hesabiniza erismek icin giris yapin.',
        cardEyebrow: 'Hesap Erisimi',
        formTitle: 'Giris Yap',
        formDescription: 'Yonetici, kasiyer veya musteri alanina devam etmek icin e-posta ve sifrenizi kullanin.',
        emailLabel: 'E-posta adresi',
        passwordLabel: 'Sifre',
        show: 'Goster',
        hide: 'Gizle',
        forgotPassword: 'Sifrenizi mi unuttunuz?',
        submit: 'Giris Yap',
        submitting: 'Giris yapiliyor...',
        footerPrompt: 'Hesabiniz yok mu?',
        footerAction: 'Simdi hesap olusturun',
        success: 'Basariyla giris yapildi!',
        validation: {
          emailRequired: 'E-posta gerekli',
          emailInvalid: 'Gecersiz e-posta adresi',
          passwordRequired: 'Sifre gerekli',
          passwordMin: 'Sifre en az 6 karakter olmali',
        },
      },
      en: {
        brand: 'ARAM',
        heroTitle: 'Welcome Back',
        heroDescription: 'Sign in to manage orders, open your dashboard and run the ARAM store.',
        heroTags: ['Secure access', 'Store support', 'Fast account access'],
        mobileTitle: 'Welcome Back',
        mobileDescription: 'Sign in to access your ARAM account.',
        cardEyebrow: 'Account Access',
        formTitle: 'Sign In',
        formDescription: 'Use your email and password to continue into the admin, cashier, or customer area.',
        emailLabel: 'Email address',
        passwordLabel: 'Password',
        show: 'Show',
        hide: 'Hide',
        forgotPassword: 'Forgot your password?',
        submit: 'Sign In',
        submitting: 'Signing In...',
        footerPrompt: "Don't have an account?",
        footerAction: 'Create one now',
        success: 'Successfully logged in!',
        validation: {
          emailRequired: 'Email is required',
          emailInvalid: 'Invalid email address',
          passwordRequired: 'Password is required',
          passwordMin: 'Password must be at least 6 characters',
        },
      },
    };

    return translations[language] || translations.en;
  }, [language]);

  const onSubmit = async (data) => {
    const normalizedData = {
      email: data.email.trim().toLowerCase(),
      password: data.password
    };
    const success = await login(normalizedData);
    if (success) {
      toast.success(copy.success, { duration: 2500 });
      const loggedInUser = useAuthStore.getState().user;
      navigate(
        redirectTo || (
          loggedInUser?.role === 'admin'
            ? '/admin'
            : loggedInUser?.role === 'cashier'
              ? '/cashier'
              : '/'
        ),
        { replace: true }
      );
    }
  };

  return (
    <div dir={isArabic ? 'rtl' : 'ltr'} className="relative min-h-screen overflow-hidden bg-[radial-gradient(circle_at_top,#eef5fc_0%,#eef5fc_38%,#ffffff_100%)] px-4 py-12 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(35,83,151,0.09),transparent_26%),radial-gradient(circle_at_80%_18%,rgba(217,192,162,0.16),transparent_24%)]" />
      <div className="relative mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="hidden rounded-[2rem] border border-[#cadcf0] bg-[linear-gradient(145deg,rgba(255,250,244,0.92),rgba(245,232,218,0.88))] p-10 shadow-[0_24px_70px_rgba(71,45,20,0.10)] lg:block">
          <strong className="text-3xl">ARAM</strong>
          <p className="mt-8 text-[11px] uppercase tracking-[0.35em] text-[#3869a0]">{copy.brand}</p>
          <h2 className="mt-4 font-serif text-5xl leading-tight text-[#112748]">{copy.heroTitle}</h2>
          <p className="mt-5 max-w-md text-base leading-8 text-[#235397]">
            {copy.heroDescription}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {copy.heroTags.map((item) => (
              <div key={item} className="rounded-full border border-[#cadcf0] bg-white/85 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#235397]">
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="mx-auto w-full max-w-md lg:max-w-none">
        <div className="text-center lg:hidden">
          <strong className="text-3xl">ARAM</strong>
          <h2 className="text-4xl font-serif text-[#112748] mb-2">{copy.mobileTitle}</h2>
          <p className="text-sm text-[#235397]">{copy.mobileDescription}</p>
        </div>

        <div className="mt-6 border border-[#cadcf0] bg-white/92 py-10 px-5 shadow-[0_24px_70px_rgba(71,45,20,0.10)] backdrop-blur-sm sm:rounded-[2rem] sm:px-10 lg:mt-0">
          <div className="mb-8 hidden lg:block">
            <p className="text-[11px] uppercase tracking-[0.32em] text-[#3869a0]">{copy.cardEyebrow}</p>
            <h3 className="mt-3 font-serif text-4xl text-[#112748]">{copy.formTitle}</h3>
            <p className="mt-3 text-sm leading-7 text-[#235397]">{copy.formDescription}</p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>
            
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="mb-2 block text-sm font-medium text-[#235397]">
                {copy.emailLabel}
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                {...register("email", { 
                  required: copy.validation.emailRequired,
                  pattern: {
                    value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                    message: copy.validation.emailInvalid
                  }
                })}
                className={`w-full rounded-2xl border bg-[#f8fbff] p-4 text-sm text-[#112748] outline-none transition-colors ${errors.email ? 'border-red-400' : 'border-[#cadcf0] focus:border-[#235397]'}`}
              />
              {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email.message}</p>}
            </div>

            {/* Password Field */}
            <div>
              <div className={`mb-2 flex items-center ${isArabic ? 'justify-between flex-row-reverse' : 'justify-between'}`}>
                <label htmlFor="password" className="block text-sm font-medium text-[#235397]">
                {copy.passwordLabel}
                </label>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-[#235397]">
                  {showPassword ? copy.hide : copy.show}
                </span>
              </div>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  {...register("password", { 
                    required: copy.validation.passwordRequired,
                    minLength: { value: 6, message: copy.validation.passwordMin }
                  })}
                  className={`w-full rounded-2xl border bg-[#f8fbff] p-4 text-sm text-[#112748] outline-none transition-colors ${isArabic ? 'pl-16' : 'pr-16'} ${errors.password ? 'border-red-400' : 'border-[#cadcf0] focus:border-[#235397]'}`}
                />
                <button
                  type="button"
                  aria-label={showPassword ? copy.hide : copy.show}
                  onClick={() => setShowPassword((prev) => !prev)}
                  className={`absolute inset-y-0 flex items-center px-5 text-[#3869a0] transition hover:text-[#112748] ${isArabic ? 'left-0' : 'right-0'}`}
                >
                  {showPassword ? (
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M3 3l18 18" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M10.584 10.587a2 2 0 102.828 2.828" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M9.363 5.365A9.466 9.466 0 0112 5c4.478 0 8.268 2.943 9.542 7a9.771 9.771 0 01-4.204 5.207M6.228 6.228A9.775 9.775 0 002.458 12c1.274 4.057 5.065 7 9.542 7a9.45 9.45 0 005.109-1.484" />
                    </svg>
                  ) : (
                    <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.7" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  )}
                </button>
              </div>
              {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-end">
              <div className="text-sm">
                <Link to="/forgot-password" className="font-medium text-[#112748] underline underline-offset-4 transition-colors hover:text-[#235397]">
                  {copy.forgotPassword}
                </Link>
              </div>
            </div>

            {authError && (
              <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-center text-red-600">
                {authError}
              </div>
            )}

            {/* Submit Button */}
            <div>
              <button
                type="submit"
                disabled={isLoading}
                className="flex w-full justify-center rounded-full border border-transparent bg-[#112748] py-4 text-sm font-medium uppercase tracking-[0.22em] text-white transition-colors duration-300 hover:bg-[#235397] disabled:opacity-50"
              >
                {isLoading ? copy.submitting : copy.submit}
              </button>
            </div>
          </form>

          <div className="mt-8 rounded-2xl border border-[#cadcf0] bg-[#f8fbff] px-4 py-3 text-center text-sm text-[#235397]">
            {language === 'ar'
              ? 'تسجيل الدخول هنا مخصص فقط للأدمن والكاشير.'
              : language === 'tr'
                ? 'Bu giris ekrani yalnizca admin ve kasiyer icindir.'
                : 'This sign-in screen is for admin and cashier accounts only.'}
          </div>
        </div>
        </div>
      </div>
    </div>
  );
};
