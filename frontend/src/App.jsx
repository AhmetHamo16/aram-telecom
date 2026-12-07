import React, { Suspense, lazy } from 'react';
import './aram.css';
import './aram-extra.css';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import ScrollToTop from './components/layout/ScrollToTop';
import { StoreContent } from './utils/storeInfo';
import StorePolicies from './components/shared/StorePolicies';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AdminLayout from './components/admin/AdminLayout';
import AdminRoute from './components/admin/AdminRoute';
import CashierRoute from './components/admin/CashierRoute';
import CashierLayout from './components/admin/CashierLayout';
import CartDrawer from './components/cart/CartDrawer';
import BackToTop from './components/layout/BackToTop';
import ProtectedRoute from './components/layout/ProtectedRoute';
import FloatingSocials from './components/shared/FloatingSocials';
import FloatingWhatsApp from './components/shared/FloatingWhatsApp';
import SitewideCodBanner from './components/layout/SitewideCodBanner';
import { contentService } from './services/contentService';

import useLangStore from './store/useLangStore';
import useCurrencyStore from './store/useCurrencyStore';
import { Toaster } from 'react-hot-toast';
import api from './services/api';

const Home = lazy(() => import('./pages/public/Storefront'));
const Shop = lazy(() => import('./pages/public/Shop'));
const BrandPage = lazy(() => import('./pages/public/BrandPage'));
const ProductDetail = lazy(() => import('./pages/public/ProductDetail'));
const Contact = lazy(() => import('./pages/public/Contact'));
const IPhone18 = lazy(() => import('./pages/public/IPhone18'));
const NotFound = lazy(() => import('./pages/public/NotFound'));
const Cart = lazy(() => import('./pages/public/Cart'));
const Checkout = lazy(() => import('./pages/public/Checkout'));
const OrderSuccess = lazy(() => import('./pages/public/OrderSuccess'));
const Login = lazy(() => import('./pages/auth/Login'));
const ForgotPassword = lazy(() => import('./pages/auth/ForgotPassword'));
const ResetPassword = lazy(() => import('./pages/auth/ResetPassword'));
const Dashboard = lazy(() => import('./pages/user/Dashboard'));
const Orders = lazy(() => import('./pages/user/Orders'));
const Profile = lazy(() => import('./pages/user/Profile'));
const Wishlist = lazy(() => import('./pages/user/Wishlist'));
const Addresses = lazy(() => import('./pages/user/Addresses'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const ProductList = lazy(() => import('./pages/admin/Products/ProductList'));
const AddProduct = lazy(() => import('./pages/admin/Products/AddProduct'));
const EditProduct = lazy(() => import('./pages/admin/Products/EditProduct'));
const OrderList = lazy(() => import('./pages/admin/Orders/OrderList'));
const OrderDetails = lazy(() => import('./pages/admin/Orders/OrderDetails'));
const UserList = lazy(() => import('./pages/admin/Users/UserList'));
const CategoryManager = lazy(() => import('./pages/admin/Categories/CategoryManager'));
const CouponManager = lazy(() => import('./pages/admin/Coupons/CouponManager'));
const AdminSettings = lazy(() => import('./pages/admin/Settings/AdminSettings'));
const AdminContent = lazy(() => import('./pages/admin/Content/StoreContentSettings'));
const AdminSecurity = lazy(() => import('./pages/admin/Security/AdminSecurity'));
const AdminProfile = lazy(() => import('./pages/admin/AdminProfile'));
const StoreSales = lazy(() => import('./pages/admin/StoreSales/StoreSales'));
const Privacy = lazy(() => import('./pages/public/Privacy'));
const CashierPOS = lazy(() => import('./pages/cashier/CashierPOS'));
const CashierOrders = lazy(() => import('./pages/cashier/CashierOrders'));
const CashierProducts = lazy(() => import('./pages/cashier/CashierProducts'));
const StockOuts = lazy(() => import('./pages/admin/StockOuts'));

const PageLoader = () => (
  <div className="flex min-h-[40vh] items-center justify-center bg-beige text-brand">
    <div className="text-sm font-bold uppercase tracking-[0.35em] text-[#155ab6]/70" dir="ltr">ARAM</div>
  </div>
);

function App() {
  const { language } = useLangStore();
  const fetchCurrency = useCurrencyStore(state => state.fetchCurrency);
  const [globalContent, setGlobalContent] = React.useState(null);

  const getDailyVisitKey = React.useCallback(() => {
    const now = new Date();
    return `aram_visit_tracked_${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  const getVisitorId = React.useCallback(() => {
    const storageKey = 'aram_visitor_id';
    const existingVisitorId = localStorage.getItem(storageKey);
    if (existingVisitorId) return existingVisitorId;

    const generatedVisitorId = `visitor_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(storageKey, generatedVisitorId);
    return generatedVisitorId;
  }, []);

  React.useEffect(() => {
    const refresh = () => contentService.getContent().then(res => setGlobalContent(res.data)).catch(() => {});
    refresh();
    window.addEventListener('aram-content-updated', refresh);
    return () => window.removeEventListener('aram-content-updated', refresh);
  }, []);

  React.useEffect(() => {
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  }, [language]);

  React.useEffect(() => {
    fetchCurrency();
  }, [fetchCurrency]);

  React.useEffect(() => {
    const visitKey = getDailyVisitKey();
    if (sessionStorage.getItem(visitKey)) return;
    if (localStorage.getItem(visitKey)) return;

    api.post('/analytics/visit', { visitorId: getVisitorId() })
      .then(() => {
        sessionStorage.setItem(visitKey, '1');
        localStorage.setItem(visitKey, '1');
      })
      .catch(() => {});
  }, [getDailyVisitKey, getVisitorId]);

  return (
    <StoreContent.Provider value={globalContent}><Router>
      <ScrollToTop />
      <div className="flex flex-col min-h-screen font-sans bg-beige text-brand">
        <Toaster position="top-right" />
        {/* Main Application Routes (with Navbar/Footer) */}
        <Routes>
          <Route path="/*" element={
            <div className="aram-store flex min-h-screen flex-col">

              <SitewideCodBanner />
              <Navbar />
              <CartDrawer />
              <main className="grow">
                <Suspense fallback={<PageLoader />}>
                  <Routes>
                    {/* Public Routes */}
                    <Route path="/" element={<Home storefront />} />
                    <Route path="/about" element={<section className="mx-auto max-w-3xl px-5 py-12">
                      <h1 className="mb-4 text-3xl font-bold">{{ar:'عن ARAM',en:'About ARAM',tr:'ARAM hakkında'}[language]}</h1>
                      <p className="mb-6 whitespace-pre-line">{globalContent?.contactInfo?.storeIntro?.[language] || {ar:'آرام للاتصالات: هواتف جديدة، هواتف مستعملة مفحوصة، أجهزة بلايستيشن وألعاب، وإكسسوارات موبايل أصلية مع الدفع عند الاستلام.',en:'ARAM Telecom: new phones, inspected used phones, PlayStation consoles and games, and genuine mobile accessories with cash on delivery.',tr:'ARAM Telecom: yeni telefonlar, kontrol edilmiş ikinci el telefonlar, PlayStation konsol ve oyunları ile orijinal mobil aksesuarlar; kapıda ödeme ile.'}[language]}</p>
                      <StorePolicies />
                      <Link className="mt-6 inline-block underline" to="/contact">{{ar:'تواصل معنا',en:'Contact us',tr:'İletişim'}[language]}</Link>
                    </section>} />
                    <Route path="/contact" element={<Contact />} />
                    <Route path="/iphone-18" element={<IPhone18 />} />
                    <Route path="/privacy" element={<Suspense fallback={<PageLoader />}><Privacy /></Suspense>} />
                    <Route path="/gizlilik" element={<Suspense fallback={<PageLoader />}><Privacy /></Suspense>} />
                    <Route path="/kvkk" element={<Suspense fallback={<PageLoader />}><Privacy /></Suspense>} />
                    <Route path="/shop" element={<Shop />} />
                    <Route path="/brands" element={<BrandPage />} />
                    <Route path="/brand/:brand" element={<BrandPage />} />
                    <Route path="/categories" element={<Home storefront />} />
                    <Route path="/phones" element={<Navigate to="/shop?category=phones" replace />} />
                    <Route path="/accessories" element={<Navigate to="/shop?category=accessories" replace />} />
                    <Route path="/wearables" element={<Navigate to="/shop?category=smartwatches" replace />} />
                    <Route path="/audio" element={<Navigate to="/shop?category=audio" replace />} />
                    <Route path="/product/:id" element={<ProductDetail />} />
                    <Route path="/cart" element={<Cart />} />
                    <Route path="/wishlist" element={<Wishlist />} />
                    <Route path="/order-success" element={<OrderSuccess />} />
                    <Route path="/order-confirmation/:id" element={<OrderSuccess />} />
                    <Route path="/checkout" element={<Checkout />} />
                    <Route path="/login" element={<Login />} />
                    <Route path="/forgot-password" element={<ForgotPassword />} />
                    <Route path="/reset-password/:token" element={<ResetPassword />} />

                    <Route element={<ProtectedRoute />}>
                      <Route path="/user/dashboard" element={<Dashboard />}>
                         <Route index element={<Orders />} />
                         <Route path="profile" element={<Profile />} />
                         <Route path="addresses" element={<Addresses />} />
                      </Route>
                    </Route>

                    <Route path="*" element={<NotFound />} />
                  </Routes>
                </Suspense>
              </main>

              <Footer />
            </div>
          } />

          {/* Admin Routes (Separate Layout, No global Navbar/Footer) */}
          <Route path="/admin" element={<AdminRoute />}>
            <Route element={<AdminLayout />}>
              <Route
                index
                element={
                  <Suspense fallback={<PageLoader />}>
                    <AdminDashboard />
                  </Suspense>
                }
              />
              <Route path="products" element={<Suspense fallback={<PageLoader />}><ProductList /></Suspense>} />
              <Route path="products/add" element={<Suspense fallback={<PageLoader />}><AddProduct /></Suspense>} />
              <Route path="products/edit/:id" element={<Suspense fallback={<PageLoader />}><EditProduct /></Suspense>} />
              <Route path="orders" element={<Suspense fallback={<PageLoader />}><OrderList /></Suspense>} />
              <Route path="store-sales" element={<Suspense fallback={<PageLoader />}><StoreSales /></Suspense>} />
              <Route path="stock-outs" element={<Suspense fallback={<PageLoader />}><StockOuts /></Suspense>} />
              <Route path="orders/:id" element={<Suspense fallback={<PageLoader />}><OrderDetails /></Suspense>} />
              <Route path="users" element={<Suspense fallback={<PageLoader />}><UserList /></Suspense>} />
              <Route path="categories" element={<Suspense fallback={<PageLoader />}><CategoryManager /></Suspense>} />
              <Route path="coupons" element={<Suspense fallback={<PageLoader />}><CouponManager /></Suspense>} />
              <Route path="settings" element={<Suspense fallback={<PageLoader />}><AdminSettings /></Suspense>} />
              <Route path="profile" element={<Suspense fallback={<PageLoader />}><AdminProfile /></Suspense>} />
              <Route path="content" element={<Suspense fallback={<PageLoader />}><AdminContent /></Suspense>} />
              <Route path="security" element={<Suspense fallback={<PageLoader />}><AdminSecurity /></Suspense>} />
            </Route>
          </Route>

          <Route path="/cashier" element={<CashierRoute />}>
            <Route element={<CashierLayout />}>
              <Route index element={<Suspense fallback={<PageLoader />}><CashierPOS /></Suspense>} />
              <Route path="orders" element={<Suspense fallback={<PageLoader />}><CashierOrders /></Suspense>} />
              <Route path="products" element={<Suspense fallback={<PageLoader />}><CashierProducts /></Suspense>} />
            </Route>
          </Route>

        </Routes>
        <BackToTop />
        <FloatingWhatsApp />
      </div>
    </Router></StoreContent.Provider>
  );
}

export default App;
