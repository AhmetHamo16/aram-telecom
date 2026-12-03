import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { orderService } from '../../services/orderService';
import useLangStore from '../../store/useLangStore';
import { toWhatsAppUrl } from '../../utils/whatsapp';
import { useContext } from 'react';
import { StoreContent } from '../../utils/storeInfo';

const STATUS_FLOW = [
  'pending_payment',
  'pending',
  'confirmed',
  'shipped',
  'delivered',
];
// Older orders may carry these intermediate statuses; show them on the matching step.
const FLOW_ALIAS = { processing: 'confirmed', out_for_delivery: 'shipped' };

const STATUS_THEMES = {
  pending_payment: {
    accent: 'from-amber-200 via-[#e8c28c] to-[#c79145]',
    pill: 'bg-amber-100 text-amber-900',
  },
  pending: {
    accent: 'from-[#ead8c1] via-[#d9bb94] to-[#b7844d]',
    pill: 'bg-[#f1e5d6] text-[#5f3a1b]',
  },
  confirmed: {
    accent: 'from-emerald-200 via-emerald-300 to-emerald-500',
    pill: 'bg-emerald-100 text-emerald-900',
  },
  processing: {
    accent: 'from-[#d7d0ff] via-[#afa2ff] to-[#7f6ee8]',
    pill: 'bg-indigo-100 text-indigo-900',
  },
  out_for_delivery: {
    accent: 'from-sky-200 via-sky-300 to-sky-500',
    pill: 'bg-sky-100 text-sky-900',
  },
  shipped: {
    accent: 'from-blue-200 via-blue-300 to-blue-600',
    pill: 'bg-blue-100 text-blue-900',
  },
  delivered: {
    accent: 'from-[#d6f7e8] via-[#99e7be] to-[#2fb573]',
    pill: 'bg-green-100 text-green-900',
  },
  cancelled: {
    accent: 'from-rose-200 via-rose-300 to-rose-500',
    pill: 'bg-rose-100 text-rose-900',
  },
};

const getSafeImage = (item) => {
  if (typeof item?.image === 'string' && item.image.trim()) return item.image;
  if (typeof item?.productImage === 'string' && item.productImage.trim()) return item.productImage;
  if (typeof item?.image?.url === 'string' && item.image.url.trim()) return item.image.url;
  return '/placeholder.svg';
};

const OrderSuccess = () => {
  const storeWhatsApp = useContext(StoreContent)?.contactInfo?.whatsapp;
  const { id } = useParams();
  const language = useLangStore((state) => state.language);
  const [orderStatus, setOrderStatus] = useState(null);
  const [statusLoading, setStatusLoading] = useState(Boolean(id));

  useEffect(() => {
    let isMounted = true;

    const loadOrderStatus = async () => {
      if (!id) {
        setStatusLoading(false);
        return;
      }

      try {
        setStatusLoading(true);
        const response = await orderService.getPublicOrderStatus(id);
        if (isMounted) {
          setOrderStatus(response.data || null);
        }
      } catch {
        if (isMounted) {
          setOrderStatus(null);
        }
      } finally {
        if (isMounted) {
          setStatusLoading(false);
        }
      }
    };

    loadOrderStatus();

    return () => {
      isMounted = false;
    };
  }, [id]);

  const content = {
    ar: {
      title: 'تم استلام طلبكم بنجاح',
      description:
        'رحلة طلبكم مع ARAM بدأت الآن. من هذه الصفحة يمكنكم متابعة الحالة الحالية، تفاصيل الطلب، وأي تحديث جديد لحظة بلحظة.',
      eyebrow: 'ARAM ORDER',
      heroNote: 'تابع طلبك بسهولة في كل خطوة.',
      viewOrders: 'متابعة الطلب',
      continueShopping: 'متابعة التسوق',
      loadingStatus: 'جاري تحميل حالة الطلب...',
      statusUnavailable: 'حالة الطلب غير متاحة حاليًا.',
      orderJourney: 'رحلة الطلب',
      orderDetails: 'تفاصيل الطلب',
      items: 'المنتجات',
      currentStatus: 'الحالة الحالية',
      orderNumber: 'رقم الطلب',
      trackingNumber: 'رقم التتبع',
      trackHint: 'يمكنكم العودة إلى هذه الصفحة في أي وقت لمتابعة أحدث تطورات الطلب.',
      timelineHint: 'نحدّث حالة الطلب هنا كلما انتقل إلى مرحلة جديدة.',
      summaryCard: 'ملخص طلبكم',
      supportLine: 'فريق ARAM يراجع طلبكم بعناية ليصلكم بأفضل صورة ممكنة.',
      productsCount: 'عدد القطع',
    },
    tr: {
      title: 'Siparişiniz başarıyla alındı',
      description:
        'ARAM sipariş yolculuğunuz şimdi başladı. Bu sayfadan siparişinizin mevcut durumunu, ürün detaylarını ve yeni güncellemeleri rahatlıkla takip edebilirsiniz.',
      eyebrow: 'ARAM ORDER',
      heroNote: 'Siparişinizi her adımda kolayca takip edin.',
      viewOrders: 'Siparişi Takip Et',
      continueShopping: 'Alışverişe Devam Et',
      loadingStatus: 'Sipariş durumu yükleniyor...',
      statusUnavailable: 'Sipariş durumu şu anda kullanılamıyor.',
      orderJourney: 'Sipariş Yolculuğu',
      orderDetails: 'Sipariş Detayları',
      items: 'Ürünler',
      currentStatus: 'Güncel durum',
      orderNumber: 'Sipariş numarası',
      trackingNumber: 'Takip numarası',
      trackHint: 'Siparişinizin en yeni güncellemelerini görmek için bu sayfaya dilediğiniz zaman dönebilirsiniz.',
      timelineHint: 'Her yeni aşamada sipariş durumunu burada güncelliyoruz.',
      summaryCard: 'Sipariş özeti',
      supportLine: 'ARAM ekibi siparişinizi özenle inceliyor ve en iyi şekilde hazırlıyor.',
      productsCount: 'Ürün adedi',
    },
    en: {
      title: 'Your order has been received in style',
      description:
        'Your ARAM order journey begins here. From this page, you can follow the latest status, order details, and every new update with ease.',
      eyebrow: 'ARAM ORDER',
      heroNote: 'Track your order easily at every step.',
      viewOrders: 'Track This Order',
      continueShopping: 'Continue Shopping',
      loadingStatus: 'Loading order status...',
      statusUnavailable: 'Order status is not available right now.',
      orderJourney: 'Order Journey',
      orderDetails: 'Order Details',
      items: 'Items',
      currentStatus: 'Current status',
      orderNumber: 'Order number',
      trackingNumber: 'Tracking number',
      trackHint: 'You can return to this page anytime to follow the latest progress of your order.',
      timelineHint: 'We update this journey every time your order moves to a new stage.',
      summaryCard: 'Order summary',
      supportLine: 'The ARAM team is reviewing your order with care to deliver it in the best possible way.',
      productsCount: 'Total pieces',
    },
  }[language] || {};

  const statusLabels = {
    ar: {
      pending_payment: 'بانتظار تأكيد الدفع',
      pending: 'تم استلام الطلب',
      confirmed: 'تم قبول الطلب',
      processing: 'الطلب يتحضر',
      out_for_delivery: 'الطلب في الطريق',
      shipped: 'الطلب في الشحن',
      delivered: 'تم التسليم',
      cancelled: 'تم إلغاء الطلب',
    },
    tr: {
      pending_payment: 'Ödeme onayı bekleniyor',
      pending: 'Sipariş alındı',
      confirmed: 'Sipariş onaylandı',
      processing: 'Sipariş hazırlanıyor',
      out_for_delivery: 'Sipariş yolda',
      shipped: 'Sipariş kargoda',
      delivered: 'Teslim edildi',
      cancelled: 'İptal edildi',
    },
    en: {
      pending_payment: 'Waiting for payment confirmation',
      pending: 'Order received',
      confirmed: 'Order approved',
      processing: 'Order is being prepared',
      out_for_delivery: 'Order is on the way',
      shipped: 'Order is in shipment',
      delivered: 'Delivered',
      cancelled: 'Cancelled',
    },
  }[language] || {};

  const statusDescriptions = {
    ar: {
      pending_payment: 'ننتظر مراجعة إشعار الدفع قبل الانتقال للخطوة التالية.',
      pending: 'تم استلام الطلب وهو الآن قيد المراجعة الأولية.',
      confirmed: 'تم اعتماد الطلب وبدء ترتيبات التجهيز.',
      processing: 'يجري تجهيز الطلب بعناية قبل الإرسال.',
      out_for_delivery: 'الطلب غادر وهو في الطريق إليكم.',
      shipped: 'تم تسليم الطلب لشركة الشحن.',
      delivered: 'اكتملت الرحلة وتم التسليم بنجاح.',
      cancelled: 'تم إلغاء هذا الطلب.',
    },
    tr: {
      pending_payment: 'Ödeme bildiriminiz kontrol ediliyor.',
      pending: 'Siparişiniz alındı ve ilk inceleme aşamasında.',
      confirmed: 'Siparişiniz onaylandı ve hazırlığa alındı.',
      processing: 'Siparişiniz özenle hazırlanıyor.',
      out_for_delivery: 'Siparişiniz size doğru yolda.',
      shipped: 'Siparişiniz kargo firmasına teslim edildi.',
      delivered: 'Sipariş yolculuğu tamamlandı.',
      cancelled: 'Bu sipariş iptal edildi.',
    },
    en: {
      pending_payment: 'We are reviewing your payment confirmation.',
      pending: 'Your order has been received and is under first review.',
      confirmed: 'Your order has been approved and moved into preparation.',
      processing: 'Your order is being prepared with care.',
      out_for_delivery: 'Your order is already on its way to you.',
      shipped: 'Your order has been handed to the shipping carrier.',
      delivered: 'Your order journey has been completed successfully.',
      cancelled: 'This order has been cancelled.',
    },
  }[language] || {};

  const currentStatus = orderStatus?.status || 'pending';
  const currentStatusLabel = statusLabels[currentStatus] || currentStatus;
  const currentTheme = STATUS_THEMES[currentStatus] || STATUS_THEMES.pending;
  const supportWhatsappLabel = {
    ar: 'تواصل عبر واتساب',
    tr: 'WhatsApp Destek',
    en: 'Contact on WhatsApp',
  }[language] || 'Contact on WhatsApp';
  const supportMessage = {
    ar: `مرحباً ARAM، أريد الاستفسار عن طلبي${id ? ` رقم ${id}` : ''}`,
    tr: `Merhaba ARAM, siparişim hakkında destek istiyorum${id ? `: ${id}` : ''}`,
    en: `Hello ARAM, I need support with my order${id ? `: ${id}` : ''}`,
  }[language] || `Hello ARAM, I need support with my order${id ? `: ${id}` : ''}`;

  const timelineSteps = (() => {
    const flowStatus = FLOW_ALIAS[currentStatus] || currentStatus;
    const currentIndex = STATUS_FLOW.indexOf(flowStatus);
    const finalIndex = currentIndex === -1 ? 1 : currentIndex;

    return STATUS_FLOW.filter((status) => status !== 'pending_payment' || flowStatus === 'pending_payment')
      .map((status, index) => {
        const stepIndex = STATUS_FLOW.indexOf(status);
        const reached = currentStatus === 'cancelled' ? false : stepIndex <= finalIndex;
        const active = status === flowStatus;
        return {
          key: status,
          label: statusLabels[status] || status,
          description: statusDescriptions[status] || '',
          reached,
          active,
          index,
        };
      });
  })();

  return (
    <div className="relative overflow-hidden bg-[#eef5fc] px-4 py-10 text-[var(--text-primary)] md:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 opacity-70">
        <div className="absolute left-[-10%] top-0 h-72 w-72 rounded-full bg-[#cadcf0] blur-3xl" />
        <div className="absolute right-[-5%] top-24 h-80 w-80 rounded-full bg-[#87acd5] blur-3xl" />
        <div className="absolute bottom-0 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-[#cadcf0] blur-3xl" />
      </div>

      <div className="relative mx-auto max-w-7xl">
        <section className="overflow-hidden rounded-[34px] border border-[#cadcf0] bg-[#f8fbff] shadow-[0_25px_80px_rgba(76,45,24,0.10)]">
          <div className={`bg-gradient-to-br ${currentTheme.accent} px-6 py-10 text-white md:px-10`}>
            <div className="max-w-3xl">
              <p className="mb-4 text-xs uppercase tracking-[0.5em] text-white/80">{content.eyebrow}</p>
              <h1 className="mb-4 max-w-2xl font-serif text-4xl leading-tight md:text-6xl">{content.title}</h1>
              <p className="max-w-2xl text-sm leading-7 text-white/85 md:text-base">{content.description}</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <span className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.22em] ${currentTheme.pill}`}>
                  {currentStatusLabel}
                </span>
                <span className="rounded-full border border-white/30 px-4 py-2 text-xs uppercase tracking-[0.24em] text-white/80">
                  {content.heroNote}
                </span>
              </div>
            </div>
          </div>

          <div className="grid gap-8 px-6 py-8 md:px-10 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-8">
              {id && (
                <div className="rounded-[28px] border border-[#cadcf0] bg-[#f8fbff] p-6 shadow-sm">
                  <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="mb-2 text-xs uppercase tracking-[0.34em] text-[#3869a0]">{content.orderJourney}</p>
                      <h2 className="font-serif text-2xl text-[#112748]">{content.summaryCard}</h2>
                    </div>
                    <p className="max-w-sm text-sm leading-7 text-[#235397]">{content.timelineHint}</p>
                  </div>

                  {statusLoading ? (
                    <p className="text-sm text-[#235397]">{content.loadingStatus}</p>
                  ) : orderStatus ? (
                    <div className="space-y-6">
                      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                        <div className="rounded-[22px] border border-[#cadcf0] bg-white p-5">
                          <p className="mb-2 text-xs uppercase tracking-[0.26em] text-[#3869a0]">{content.orderNumber}</p>
                          <p className="break-all text-sm font-semibold text-[#112748]">{orderStatus.invoiceNumber || orderStatus._id}</p>
                        </div>
                        <div className="rounded-[22px] border border-[#cadcf0] bg-white p-5">
                          <p className="mb-2 text-xs uppercase tracking-[0.26em] text-[#3869a0]">{content.currentStatus}</p>
                          <p className="text-sm font-semibold text-[#112748]">{currentStatusLabel}</p>
                        </div>
                        <div className="rounded-[22px] border border-[#cadcf0] bg-white p-5">
                          <p className="mb-2 text-xs uppercase tracking-[0.26em] text-[#3869a0]">{content.productsCount}</p>
                          <p className="text-sm font-semibold text-[#112748]">{Array.isArray(orderStatus.items) ? orderStatus.items.length : 0}</p>
                        </div>
                      </div>

                      {orderStatus.trackingNumber ? (
                        <div className="rounded-[24px] border border-[#cadcf0] bg-white p-5">
                          <p className="mb-2 text-xs uppercase tracking-[0.26em] text-[#3869a0]">{content.trackingNumber}</p>
                          <p className="text-sm font-semibold text-[#112748]">{orderStatus.trackingNumber}</p>
                        </div>
                      ) : null}

                      <div className="rounded-[24px] border border-[#cadcf0] bg-white p-5">
                        <div className="space-y-5">
                          {timelineSteps.map((step) => (
                            <div key={step.key} className="flex gap-4">
                              <div className="flex flex-col items-center">
                                <div
                                  className={`flex h-10 w-10 items-center justify-center rounded-full border text-sm font-semibold ${
                                    step.active
                                      ? 'border-[#3d2416] bg-[#3d2416] text-white'
                                      : step.reached
                                        ? 'border-[#b88654] bg-[#f3e6d7] text-[#5d3b22]'
                                        : 'border-[#e8d7c4] bg-[#fbf6f0] text-[#c5ae96]'
                                  }`}
                                >
                                  {step.reached ? '•' : step.index + 1}
                                </div>
                                {step.index !== timelineSteps.length - 1 ? (
                                  <div className={`mt-2 h-10 w-px ${step.reached ? 'bg-[#87acd5]' : 'bg-[#cadcf0]'}`} />
                                ) : null}
                              </div>
                              <div className="pb-2">
                                <p className={`text-sm font-semibold ${step.active ? 'text-[#112748]' : 'text-[#235397]'}`}>{step.label}</p>
                                <p className="mt-1 max-w-xl text-sm leading-7 text-[#3869a0]">{step.description}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>

                      <p className="text-sm leading-7 text-[#235397]">{content.trackHint}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-[#235397]">{content.statusUnavailable}</p>
                  )}
                </div>
              )}

              {Array.isArray(orderStatus?.items) && orderStatus.items.length > 0 ? (
                <div className="rounded-[28px] border border-[#cadcf0] bg-[#f8fbff] p-6 shadow-sm">
                  <div className="mb-5 flex items-end justify-between gap-4">
                    <div>
                      <p className="mb-2 text-xs uppercase tracking-[0.34em] text-[#3869a0]">{content.orderDetails}</p>
                      <h2 className="font-serif text-2xl text-[#112748]">{content.items}</h2>
                    </div>
                  </div>

                  <div className="grid gap-4 md:grid-cols-2">
                    {orderStatus.items.map((item, index) => (
                      <div
                        key={`${item.name}-${index}`}
                        className="flex items-center gap-4 rounded-[22px] border border-[#cadcf0] bg-white p-4"
                      >
                        <img
                          src={getSafeImage(item)}
                          alt={item.name}
                          className="h-20 w-20 rounded-[18px] object-cover"
                          onError={(event) => {
                            event.currentTarget.src = '/placeholder.svg';
                          }}
                        />
                        <div className="min-w-0 flex-1 text-left">
                          <p className="truncate font-medium text-[#112748]">{item.name}</p>
                          <p className="mt-1 text-sm text-[#3869a0]">x{item.quantity}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <aside className="space-y-6">

              <div className="rounded-[28px] border border-[#cadcf0] bg-[#112748] p-6 text-white shadow-sm">
                <p className="mb-2 text-xs uppercase tracking-[0.34em] text-[#87acd5]">{content.orderDetails}</p>
                <h3 className="font-serif text-2xl">{content.supportLine}</h3>
                <div className="mt-6 flex flex-col gap-3">
                  <Link
                    to={id ? `/order-confirmation/${id}` : '/shop'}
                    className="inline-flex items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-[#112748] transition hover:bg-[#eef5fc]"
                  >
                    {content.viewOrders}
                  </Link>
                  <Link
                    to="/shop"
                    className="inline-flex items-center justify-center rounded-full border border-white/20 px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-white/10"
                  >
                    {content.continueShopping}
                  </Link>
                  <a
                    href={toWhatsAppUrl(storeWhatsApp, supportMessage)}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center justify-center rounded-full bg-[#25D366] px-6 py-3 text-sm font-semibold uppercase tracking-[0.2em] text-white transition hover:bg-[#128C7E]"
                  >
                    {supportWhatsappLabel}
                  </a>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </div>
    </div>
  );
};

export default OrderSuccess;
