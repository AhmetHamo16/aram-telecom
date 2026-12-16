import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { orderService } from '../../services/orderService';
import useCartStore from '../../store/cartStore';
import useLangStore from '../../store/useLangStore';
import { translations } from '../../i18n/translations';
import useCurrencyStore from '../../store/useCurrencyStore';
import { userService } from '../../services/userService';
import { settingsService } from '../../services/settingsService';
import useAuthStore from '../../store/authStore';
import toast from 'react-hot-toast';
import { resolveProductImage } from '../../utils/assets';
import { couponService } from '../../services/couponService';
import { apiErrorMessage } from '../../utils/apiErrors';
import { optionSize } from '../../utils/catalog';

const Checkout = () => {
  const [step, setStep] = useState(1);
  const progressRef = useRef(null);
  // On a new step, bring the steps bar into view: on phones the button that moves on sits far down the page.
  const firstStep = useRef(true);
  useEffect(() => {
    if (firstStep.current) { firstStep.current = false; return; }
    const top = progressRef.current?.getBoundingClientRect().top;
    if (top !== undefined && top < 0) {
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      window.scrollTo({ top: window.scrollY + top - 90, behavior: reduce ? 'auto' : 'smooth' });
    }
  }, [step]);
  const [shippingData, setShippingData] = useState(null);
  const [couponCode, setCouponCode] = useState('');
  const [discountAmount, setDiscountAmount] = useState(0);
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [savedAddresses, setSavedAddresses] = useState([]);
  const [selectedAddressIndex, setSelectedAddressIndex] = useState(-1);
  const [isUploading, setIsUploading] = useState(false);

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm({ defaultValues: { country: 'Turkey' } });
  const navigate = useNavigate();

  // Load real cart data from Zustand store
  const { items: cartItems, getTotal, clearCart } = useCartStore();
  const { isAuthenticated } = useAuthStore();
  const { language } = useLangStore();
  
  const currentCountry = watch('country');
  const isTurkey = language === 'tr' || currentCountry === 'Turkey';
  
  const formatPrice = useCurrencyStore(state => state.formatPrice);
  const t = translations[language].checkout;
  const ui = {
    en: {
      savedAddresses: 'Saved Addresses',
      paymentMethod: 'Payment Method',
      editShipping: 'Edit Shipping',
      cashOnDelivery: 'Cash on Delivery',
      codDescription: 'Place your order now and pay in cash when it arrives at your door.',
      placeCodOrder: 'Place Cash on Delivery Order',
      processing: 'Processing...',
      apply: 'Apply',
      shippingDiscount: 'Shipping Discount',
      discount: 'Discount',
      cartEmpty: 'Your cart is empty',
      returnToShop: 'Return to Shop',
    },
    ar: {
      savedAddresses: 'العناوين المحفوظة',
      paymentMethod: 'طريقة الدفع',
      editShipping: 'تعديل الشحن',
      processing: 'جارٍ المعالجة...',
      apply: 'تطبيق',
      shippingDiscount: 'خصم الشحن',
      discount: 'الخصم',
      cartEmpty: 'سلتك فارغة',
      returnToShop: 'العودة إلى المتجر',
    },
    tr: {
      savedAddresses: 'Kayıtlı Adresler',
      paymentMethod: 'Ödeme Yöntemi',
      editShipping: 'Teslimatı Düzenle',
      cashOnDelivery: 'Kapıda Ödeme',
      codDescription: 'Siparişini şimdi tamamla, kapıya geldiğinde nakit olarak öde.',
      placeCodOrder: 'Kapıda Ödeme Siparişini Tamamla',
      processing: 'İşleniyor...',
      apply: 'Uygula',
      shippingDiscount: 'Kargo İndirimi',
      discount: 'İndirim',
      cartEmpty: 'Sepetiniz boş',
      returnToShop: 'Mağazaya Dön',
    },
  }[language];
  if (language === 'ar') {
    Object.assign(ui, {
      cashOnDelivery: 'الدفع عند الاستلام',
      codDescription: 'أكمل طلبك الآن وادفعي نقدًا عند وصول الطلب إلى بابك.',
      placeCodOrder: 'تأكيد طلب الدفع عند الباب',
      savedAddresses: 'العناوين المحفوظة',
      paymentMethod: 'طريقة الدفع',
      editShipping: 'تعديل الشحن',
      processing: 'جارٍ المعالجة...',
      apply: 'تطبيق',
      shippingDiscount: 'خصم الشحن',
      discount: 'الخصم',
      cartEmpty: 'سلتك فارغة',
      returnToShop: 'العودة إلى المتجر',
      confirmation: 'التأكيد',
      securePayment: 'ادفع نقدًا عند استلام طلبك',
      required: 'مطلوب',
    });
  } else if (language === 'tr') {
    Object.assign(ui, {
      cashOnDelivery: 'Kapıda Ödeme',
      codDescription: 'Siparişini şimdi tamamla, kapıya geldiğinde nakit olarak öde.',
      placeCodOrder: 'Kapıda Ödeme Siparişini Tamamla',
      confirmation: 'Onay',
      securePayment: 'Siparişinizi teslim alırken nakit ödeyin',
      required: 'Gerekli',
    });
  } else {
    Object.assign(ui, {
      cashOnDelivery: 'Cash on Delivery',
      codDescription: 'Place your order now and pay in cash when it arrives at your door.',
      placeCodOrder: 'Place Cash on Delivery Order',
      confirmation: 'Confirmation',
      securePayment: 'Pay in cash when your order arrives',
      required: 'Required',
    });
  }
  const feedbackCopy = {
    en: {
      couponApplied: 'Coupon applied successfully!',
      couponInvalid: 'Invalid coupon code.',
      codOrderCreated: 'Cash on delivery order created successfully!',
      createOrderFailed: 'Failed to create order, please try again.',
      paymentMethodUnavailable: 'This payment method is currently unavailable.',
    },
    ar: {
      couponApplied: 'تم تطبيق الكوبون بنجاح',
      couponInvalid: 'رمز الكوبون غير صحيح',
      createOrderFailed: 'تعذر إنشاء الطلب، حاول مرة أخرى',
    },
    tr: {
      couponApplied: 'Kupon başarıyla uygulandi!',
      couponInvalid: 'Geçersiz kupon kodu.',
      codOrderCreated: 'Kapıda ödeme siparişi başarıyla oluşturuldu!',
      createOrderFailed: 'Sipariş oluşturulamadı, lütfen tekrar deneyin.',
      paymentMethodUnavailable: 'Bu ödeme yöntemi şu anda kullanılamıyor.',
    },
  }[language] || {
    couponApplied: 'Coupon applied successfully!',
    couponInvalid: 'Invalid coupon code.',
    codOrderCreated: 'Cash on delivery order created successfully!',
    createOrderFailed: 'Failed to create order, please try again.',
    paymentMethodUnavailable: 'This payment method is currently unavailable.',
  };
  if (language === 'ar') {
    Object.assign(feedbackCopy, {
      couponApplied: 'تم تطبيق الكوبون بنجاح',
      couponInvalid: 'رمز الكوبون غير صحيح',
      codOrderCreated: 'تم إنشاء طلب الدفع عند الباب بنجاح',
      createOrderFailed: 'تعذر إنشاء الطلب، حاول مرة أخرى',
      paymentMethodUnavailable: 'طريقة الدفع غير متاحة حاليًا.',
    });
  }

  const shippingMessage = {
    en: {
      unlocked: 'Free shipping applies to orders of {threshold} and above.',
      remaining: 'Add {remaining} more to unlock free shipping.',
    },
    ar: {
      unlocked: 'الشحن مجاني للطلبات بقيمة {threshold} فأكثر.',
      remaining: 'أضف {remaining} أكثر للحصول على شحن مجاني.',
    },
    tr: {
      unlocked: '{threshold} ve üzeri siparişlerde kargo ücretsizdir.',
      remaining: 'Ücretsiz kargo için sepetine {remaining} daha ekle.',
    },
  }[language] || {
    unlocked: 'Free shipping applies to orders of {threshold} and above.',
    remaining: 'Add {remaining} more to unlock free shipping.',
  };

  const subtotal = getTotal();
  const [adminSettings, setAdminSettings] = useState(null);
  const threshold = adminSettings?.freeShippingThreshold ?? 2000;
  const baseShippingVal = adminSettings?.shippingCost ?? 25;
  const shippingCost = subtotal >= threshold || subtotal === 0 ? 0 : baseShippingVal;
  const freeShippingRemaining = Math.max(0, threshold - subtotal);
  const total = subtotal + shippingCost - discountAmount;

  useEffect(() => {
    settingsService.getSettings().then(res => {
      if(res.data) setAdminSettings(res.data);
    }).catch(console.error);

    if (isAuthenticated) {
      userService.getProfile().then(res => {
         if (res.data && res.data.addresses) setSavedAddresses(res.data.addresses);
      }).catch(console.error);
    }
  }, [isAuthenticated]);

  const handleSelectAddress = (addr, idx) => {
    setSelectedAddressIndex(idx);
    const fullName = addr.fullName || '';
    setValue('firstName', fullName.split(' ')[0] || '');
    setValue('lastName', fullName.split(' ').slice(1).join(' ') || '');
    setValue('phone', addr.phone || '');
    setValue('address', addr.street || '');
    setValue('city', addr.city || '');
    setValue('zipCode', addr.zipCode || addr.postalCode || '');
    setValue('country', addr.country || 'TR');
  };

  const onShippingSubmit = (data) => {
    setShippingData(data);
    setStep(2); // Proceed to Payment Step
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    couponService.validateCoupon({
      code: couponCode.trim(),
      purchaseAmount: subtotal,
      shippingCost
    }).then((response) => {
      setDiscountAmount(Number(response.discountAmount || 0));
      setAppliedCoupon(response.data || null);
      toast.success(feedbackCopy.couponApplied);
    }).catch((error) => {
      setDiscountAmount(0);
      setAppliedCoupon(null);
      toast.error(apiErrorMessage(error, language, feedbackCopy.couponInvalid));
    });
  };

  const handleCODSubmit = async () => {
    try {
      setIsUploading(true);
      
      const rawItems = cartItems || [];
      if (!rawItems || rawItems.length === 0) {
        setIsUploading(false);
        return toast.error('Your cart is empty');
      }

      const cleanItems = rawItems.map(item => ({
        product:item._id || item.product?._id || item.product,
        variant:item._variantId || undefined, quantity:item.quantity
      }));

      const orderData = {
        items: cleanItems,
        shippingAddress: {
          fullName: `${shippingData.firstName || ''} ${shippingData.lastName || ''}`.trim(),
          email: shippingData.email || '',
          phone: shippingData.phone || '',
          street: shippingData.address,
          city: shippingData.city,
          zipCode: shippingData.zipCode || '00000',
          country: shippingData.country || 'TR',
        },
        couponCode: appliedCoupon?.code || undefined,
        preferredLanguage: language,
      };
      const response = await orderService.createOrder(orderData);

      if (response.success) {
        toast.success(feedbackCopy.codOrderCreated);
        clearCart();
        navigate(`/order-confirmation/${response.order._id}`);
      }
    } catch (error) {
      console.error("=== CHECKOUT SUBMIT ERROR ===", error.response?.data || error.message);
      toast.error(apiErrorMessage(error, language, feedbackCopy.createOrderFailed));
    } finally {
      setIsUploading(false);
    }
  };


  if (cartItems.length === 0 && step === 1) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center h-[60vh] flex flex-col items-center justify-center">
        <h2 className="text-2xl font-serif mb-4">{ui.cartEmpty}</h2>
        <button onClick={() => navigate('/shop')} className="bg-black text-white px-8 py-3 hover:bg-gold transition-colors">{ui.returnToShop}</button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-10 font-sans text-black sm:px-6 sm:py-16 lg:px-8">
      
      {/* Checkout Progress */}
      <div ref={progressRef} className="mb-10 flex flex-wrap items-center justify-center gap-1.5 sm:mb-12 sm:gap-0">
        <div className={`flex items-center whitespace-nowrap rounded-full px-2 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm ${step >= 1 ? 'bg-[#112748] text-white font-medium shadow-sm' : 'bg-gray-100 text-gray-400'}`}>
          <span className={`me-1.5 flex h-6 w-6 shrink-0 items-center sm:me-2 sm:h-8 sm:w-8 justify-center rounded-full ${step >= 1 ? 'bg-white text-[#112748]' : 'bg-gray-200 text-gray-500'}`}>1</span>
          {t.shippingInfo}
        </div>
        <div className={`hidden h-px w-12 mx-4 sm:block ${step >= 2 ? 'bg-black' : 'bg-gray-200'}`}></div>
        <div className={`flex items-center whitespace-nowrap rounded-full px-2 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm ${step >= 2 ? 'bg-[#112748] text-white font-medium shadow-sm' : 'bg-gray-100 text-gray-400'}`}>
          <span className={`me-1.5 flex h-6 w-6 shrink-0 items-center sm:me-2 sm:h-8 sm:w-8 justify-center rounded-full ${step >= 2 ? 'bg-white text-[#112748]' : 'bg-gray-200 text-gray-500'}`}>2</span>
          {t.paymentInfo}
        </div>
        <div className={`hidden h-px w-12 mx-4 sm:block ${step >= 3 ? 'bg-black' : 'bg-gray-200'}`}></div>
        <div className={`flex items-center whitespace-nowrap rounded-full px-2 py-1.5 text-xs sm:px-3 sm:py-2 sm:text-sm ${step >= 3 ? 'bg-[#112748] text-white font-medium shadow-sm' : 'bg-gray-100 text-gray-400'}`}>
          <span className={`me-1.5 flex h-6 w-6 shrink-0 items-center sm:me-2 sm:h-8 sm:w-8 justify-center rounded-full ${step >= 3 ? 'bg-white text-[#112748]' : 'bg-gray-200 text-gray-500'}`}>3</span>
          {ui.confirmation}
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-12">
        
        {/* Main Form Area */}
        <div className="w-full lg:w-2/3">
          
          {step === 1 && (
            <div className="rounded border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
              <h2 className="text-2xl font-serif mb-6">{t.shippingAddress || 'Shipping Address'}</h2>
              
              {savedAddresses.length > 0 && (
                <div className="mb-8">
                  <h3 className="text-sm font-medium text-gray-700 uppercase tracking-widest mb-4">{ui.savedAddresses}</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {savedAddresses.map((addr, idx) => (
                      <div 
                        key={idx} 
                        onClick={() => handleSelectAddress(addr, idx)}
                        className={`p-4 border rounded cursor-pointer transition-colors ${selectedAddressIndex === idx ? 'border-brand bg-brand/5' : 'border-gray-200 hover:border-brand'}`}
                      >
                        <p className="font-medium text-sm text-brand mb-1">{addr.fullName}</p>
                        <p className="text-xs text-gray-600 mb-1">{addr.street}, {addr.city}</p>
                        <p className="text-xs text-gray-500">{addr.country} • {addr.phone}</p>
                      </div>
                    ))}
                  </div>
                  <div className="my-6 border-t border-gray-200"></div>
                </div>
              )}

              <form onSubmit={handleSubmit(onShippingSubmit)} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="checkout-email" className="block text-sm font-medium mb-1">{t.emailAddress || 'Email Address'}</label>
                    <input id="checkout-email" autoComplete="email" type="email" {...register("email", { required: true })} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black" />
                    {errors.email && <span className="text-red-500 text-xs mt-1">{ui.required}</span>}
                  </div>
                  <div>
                    <label htmlFor="checkout-firstName" className="block text-sm font-medium mb-1">{t.firstName || 'First Name'}</label>
                    <input id="checkout-firstName" autoComplete="given-name" {...register("firstName", { required: true })} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black" />
                    {errors.firstName && <span className="text-red-500 text-xs mt-1">{ui.required}</span>}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label htmlFor="checkout-lastName" className="block text-sm font-medium mb-1">{t.lastName || 'Last Name'}</label>
                    <input id="checkout-lastName" autoComplete="family-name" {...register("lastName", { required: true })} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black" />
                    {errors.lastName && <span className="text-red-500 text-xs mt-1">{ui.required}</span>}
                  </div>
                  <div>
                    <label htmlFor="checkout-phone" className="block text-sm font-medium mb-1">{t.phoneNumber || 'Phone Number'}</label>
                    <input id="checkout-phone" autoComplete="tel" type="tel" {...register("phone", { required: true })} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black" />
                    {errors.phone && <span className="text-red-500 text-xs mt-1">{ui.required}</span>}
                  </div>
                </div>

                <div>
                  <label htmlFor="checkout-country" className="block text-sm font-medium mb-1">{t.countryLabel || 'Country'}</label>
                  <select id="checkout-country" autoComplete="country-name" {...register("country", { required: true })} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black bg-white">
                    <option value="Turkey">{{ ar: 'تركيا', en: 'Turkey', tr: 'Türkiye' }[language] || 'Turkey'}</option>
                  </select>
                  {errors.country && <span className="text-red-500 text-xs mt-1">{ui.required}</span>}
                </div>

                <div>
                  <label htmlFor="checkout-address" className="block text-sm font-medium mb-1">{t.address1 || 'Address Line 1'}</label>
                  <input id="checkout-address" autoComplete="address-line1" {...register("address", { required: true })} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black" />
                </div>
                
                <div>
                  <label htmlFor="checkout-addressLine2" className="block text-sm font-medium mb-1 text-gray-500">{t.address2 || 'Address Line 2 (Optional)'}</label>
                  <input id="checkout-addressLine2" autoComplete="address-line2" {...register("addressLine2")} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black" placeholder="" />
                </div>

                <div className={`grid grid-cols-1 gap-6 ${isTurkey ? 'md:grid-cols-1' : 'md:grid-cols-3'}`}>
                  <div className={isTurkey ? '' : 'md:col-span-2'}>
                    <label htmlFor="checkout-city" className="block text-sm font-medium mb-1">{t.city || 'City'}</label>
                    <input id="checkout-city" autoComplete="address-level2" {...register("city", { required: true })} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black" />
                  </div>
                  {!isTurkey && (
                    <div className="col-span-1">
                      <label htmlFor="checkout-zipCode" className="block text-sm font-medium mb-1">{t.postalCode || 'Postal Code'}</label>
                      <input id="checkout-zipCode" autoComplete="postal-code" {...register("zipCode", { required: !isTurkey })} className="w-full border border-gray-300 p-3 focus:outline-none focus:border-black" />
                      {errors.zipCode && <span className="text-red-500 text-xs mt-1">{ui.required}</span>}
                    </div>
                  )}
                </div>
                
                <div className="pt-4 flex justify-end">
                  <button type="submit" className="w-full bg-black px-8 py-4 text-sm font-medium uppercase tracking-widest text-white transition-colors duration-300 hover:bg-gold sm:w-auto">
                    {t.paymentInfo || 'Continue to Payment'}
                  </button>
                </div>

              </form>
            </div>
          )}

          {step === 2 && (
            <div className="rounded border border-gray-100 bg-white p-5 shadow-sm sm:p-8">
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-2xl font-serif">{ui.paymentMethod}</h2>
                <button onClick={() => setStep(1)} className="text-sm underline hover:text-gold transition-colors">{ui.editShipping}</button>
              </div>
              
              <div className="mb-6 p-4 bg-white border border-gray-200 rounded">
                <p className="font-medium text-sm mb-1">{shippingData?.firstName} {shippingData?.lastName}</p>
                <p className="text-sm text-gray-600">{shippingData?.email}</p>
                <p className="text-sm text-gray-600">{shippingData?.address}, {shippingData?.city} {shippingData?.zipCode}</p>
              </div>

              <h3 className="font-bold">{ui.cashOnDelivery}</h3>
              <p>{{ar:'ادفع للمندوب عند وصول طلبك.',tr:'Siparişiniz geldiğinde kuryeye ödeme yapın.',en:'Pay the courier when your order arrives.'}[language]}</p>
               
               <button 
                 onClick={handleCODSubmit} 
                 disabled={isUploading}
                 className="w-full bg-[#153962] text-white py-4 uppercase tracking-widest text-sm font-medium hover:bg-[#235397] transition-colors duration-300 disabled:opacity-50 disabled:cursor-not-allowed mt-4"
               >
                 {isUploading ? ui.processing : ui.placeCodOrder}
               </button>
              
              <div className="mt-8 pt-6 border-t border-gray-200">
                <div className="flex items-center justify-center gap-3 text-brand">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                  <span className="text-xs font-bold uppercase tracking-widest text-gray-500">{ui.securePayment}</span>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Order Summary Sidebar */}
        <div className="w-full lg:w-1/3">
          <div className="bg-white p-6 md:p-8 rounded shadow-sm border border-gray-100 lg:sticky lg:top-28">
            <h3 className="text-xl font-serif mb-6">{t.orderSummary || 'Order Summary'}</h3>
            
            <div className="space-y-4 mb-6">
              {cartItems.map((item) => (
                <div key={item._variantId || [item._id || item.id, item.selectedColor].join(":")} className="flex justify-between items-center">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-16 bg-gray-200 overflow-hidden relative">
                      <img loading="lazy" src={resolveProductImage(item, '/placeholder.svg')} alt={item.name?.[language] || item.name?.en || item.name || 'ARAM product'} className="w-full h-full object-cover" />
                      
                      <span className="absolute -top-2 -right-2 bg-black text-white text-[10px] w-5 h-5 flex items-center justify-center rounded-full z-10">{item.quantity}</span>
                    </div>
                    <span className="text-sm font-medium truncate max-w-[120px]">{item.name?.[language] || item.name?.en || item.name}<small className="block">{[item.selectedColor, optionSize(item.size)].filter(Boolean).join(' / ')}</small></span>
                  </div>
                  <span className="text-sm font-medium">{formatPrice(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-200 pt-6 space-y-3 mb-6 relative">
              
              {/* Promo Code area */}
              {step === 1 && (
                <div className="mb-6">
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input 
                      type="text" 
                      placeholder={t.promoCode || 'Promo Code'} 
                      value={couponCode} 
                      onChange={(e) => { setCouponCode(e.target.value); setAppliedCoupon(null); setDiscountAmount(0); }}
                      className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black"
                    />
                    <button type="submit" className="bg-black text-white px-4 py-2 text-sm hover:bg-gold transition-colors">{ui.apply}</button>
                  </form>
                </div>
              )}

              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t.subtotal || 'Subtotal'}</span>
                <span className="font-medium">{formatPrice(subtotal.toFixed(2))}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-500">{t.shipping || 'Shipping'}</span>
                <span className="font-medium">{formatPrice(Math.max(0, shippingCost - (appliedCoupon?.discountType === 'free_shipping' ? discountAmount : 0)).toFixed(2))}</span>
              </div>
              {threshold > 0 && (
                <div className="rounded border border-[#cadcf0] bg-[#f8fbff] px-3 py-2 text-xs text-[#235397]">
                  {subtotal >= threshold
                    ? shippingMessage.unlocked.replace('{threshold}', formatPrice(threshold))
                    : shippingMessage.remaining.replace('{remaining}', formatPrice(freeShippingRemaining))}
                </div>
              )}
              {discountAmount > 0 && (
                <div className="flex justify-between text-sm text-green-600">
                  <span>{appliedCoupon?.discountType === 'free_shipping' ? ui.shippingDiscount : ui.discount}</span>
                  <span>-{formatPrice(discountAmount.toFixed(2))}</span>
                </div>
              )}
              <div className="flex justify-between items-center pt-4 border-t border-gray-200 mt-4">
                <span className="text-lg font-serif">{t.total || 'Total'}</span>
                <span className="text-xl font-medium">{formatPrice(total.toFixed(2))}</span>
              </div>
            </div>
            
          </div>
        </div>

      </div>
    </div>
  );
};

export default Checkout;
