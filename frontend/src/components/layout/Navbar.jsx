import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import useAuthStore from '../../store/authStore';
import useCartStore from '../../store/cartStore';
import useWishlistStore from '../../store/useWishlistStore';
import useTranslation from '../../hooks/useTranslation';
import { productService } from '../../services/productService';
import { useFilledSections, useFilledBrands, hasSection, hasBrand, accessoriesLink } from '../../store/useCatalogSections';
import useCurrencyStore from '../../store/useCurrencyStore';
import useDarkMode from '../../hooks/useDarkMode';
import { shopCopy } from '../../i18n/shop';
import { resolveProductImage } from '../../utils/assets';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const { items: cartItems, openDrawer } = useCartStore();
  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);
  const { items: wishlistItems } = useWishlistStore();
  const wishlistCount = wishlistItems.length;
  const navigate = useNavigate();
  const location = useLocation();
  const { t, language, setLanguage } = useTranslation('navbar');
  const [colorTheme, setTheme] = useDarkMode();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = React.useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const [isScrolled, setIsScrolled] = React.useState(false);

  React.useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const inShop=location.pathname==='/shop';
  const filled = useFilledSections();
  const accessoriesTo = accessoriesLink(filled);
  const brandsWithProducts = useFilledBrands();
  const navBrands = showcaseBrands.filter(([, key]) => hasBrand(brandsWithProducts, key));
  const shopText=shopCopy[language]||shopCopy.en;
  const cartPopover=React.useRef(null);
  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [searchResults, setSearchResults] = React.useState([]);
  const formatPrice = useCurrencyStore(state => state.formatPrice);
  const handleCartClick = () => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
    openDrawer();
  };
  const copy = {
    en: {
      about: 'About Us',
      menu: 'Menu',
      language: 'Language',
      wishlist: 'Wishlist',
      cart: 'Cart',
      searchPlaceholder: 'Search products...',
      searchResults: 'Products',
      viewAllResults: 'View all results',
      account: 'Account',
      close: 'Close',
    },
    ar: {
      about: 'من نحن',
      menu: 'القائمة',
      language: 'اللغة',
      wishlist: 'المفضلة',
      cart: 'السلة',
      searchPlaceholder: 'ابحث عن المنتجات...',
      searchResults: 'المنتجات',
      viewAllResults: 'عرض كل النتائج',
      account: 'الحساب',
      close: 'إغلاق',
    },
    tr: {
      about: 'Hakkımızda',
      menu: 'Menü',
      language: 'Dil',
      wishlist: 'Favoriler',
      cart: 'Sepet',
      searchPlaceholder: 'Ürün ara...',
      searchResults: 'Ürünler',
      viewAllResults: 'Tüm sonuçları gör',
      account: 'Hesap',
      close: 'Kapat',
    },
  }[language] || {
    about: 'About Us',
    menu: 'Menu',
    language: 'Language',
    wishlist: 'Wishlist',
    cart: 'Cart',
    searchPlaceholder: 'Search products...',
    searchResults: 'Products',
    viewAllResults: 'View all results',
    account: 'Account',
    close: 'Close',
  };
  if (language === 'ar') {
    Object.assign(copy, {
      about: 'من نحن',
      menu: 'القائمة',
      language: 'اللغة',
      wishlist: 'المفضلة',
      cart: 'السلة',
      searchPlaceholder: 'ابحث عن المنتجات...',
      searchResults: 'المنتجات',
      viewAllResults: 'عرض كل النتائج',
      account: 'الحساب',
      close: 'إغلاق',
    });
  }
  const cashierLabel = language === 'ar' ? 'الكاشير' : language === 'tr' ? 'Kasiyer' : 'Cashier';

  React.useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setIsSearchOpen(false);
        setSearchQuery('');
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, []);

  React.useEffect(() => {
    let active=true;
    const fetchSearch = async () => {
      if (searchQuery.trim().length > 1) {
        try {
          const res = await productService.getProducts({ search: searchQuery, limit: 5 });
          if(active)setSearchResults(res.data || []);
        } catch (err) {
          console.error(err);
        }
      } else {
        setSearchResults([]);
      }
    };
    const timeout = setTimeout(fetchSearch, 300);
    return () => {active=false; clearTimeout(timeout)};
  }, [searchQuery]);

  React.useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsSearchOpen(false);
  }, [location.pathname]);

  React.useEffect(() => {
    if (!isMobileMenuOpen) {
      document.body.style.overflow = '';
      return undefined;
    }

    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setIsSearchOpen(false);
      navigate(`/shop?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <>
    <nav className={`sticky top-0 w-full z-[120] transition-all duration-300 ${isScrolled ? 'backdrop-blur-xl shadow-[0_16px_40px_rgba(44,29,18,0.08)] dark:border-b dark:border-gold' : 'bg-transparent dark:bg-transparent'} bg-[var(--navbar-bg)] text-[var(--text-primary)]`}>
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-[4.5rem] sm:h-16 rounded-b-[1.5rem] border-b border-[#cadcf0]/70 bg-white/80 px-1 shadow-[0_8px_24px_rgba(25,58,99,0.04)] backdrop-blur-md md:rounded-none md:border-b-0 md:bg-transparent md:px-0 md:shadow-none">
          
          {/* Logo (allowed to shrink so icons on right are protected) */}
          <div className="shrink flex items-center min-w-[82px]">
            <Link to="/" className="aram-nav-logo" dir="ltr">
              <strong>ARAM</strong><small>TELECOM</small>
            </Link>
          </div>
          
          {/* Main Navigation - Desktop */}
          <div className="hidden md:flex items-center gap-3 xl:gap-6 font-semibold">
            <Link to="/shop">{t.shop}</Link>
            {!inShop && navBrands.map(([name, key, ar]) => <Link key={key} className="hidden xl:inline hover:underline" to={'/brand/' + key}>{language === 'ar' ? ar : name}</Link>)}
            {inShop || !accessoriesTo ? <Link to="/about">{copy.about}</Link> : <Link to={accessoriesTo}>{{ar:'إكسسوارات',en:'Accessories',tr:'Aksesuarlar'}[language]}</Link>}
          </div>

          {/* Icons Grid (Strict shrink-0 to preserve hitboxes) */}
          <div className="flex items-center gap-1.5 sm:gap-4 md:gap-6 shrink-0 relative z-10 w-auto justify-end">
            
            {/* Language Switcher */}
            <select className="hidden md:block bg-transparent text-sm font-semibold" aria-label={{ ar: 'اللغة', tr: 'Dil', en: 'Language' }[language]} value={language} onChange={event => setLanguage(event.target.value)}>
              <option value="ar">AR</option><option value="en">EN</option><option value="tr">TR</option>
            </select>

            {inShop && <form onSubmit={handleSearchSubmit} className="hidden lg:flex"><input type="search" aria-label={shopText.search} placeholder={copy.searchPlaceholder} className="rounded border border-[var(--border-color)] bg-[var(--bg-card)] px-3 py-2" value={searchQuery} onChange={e=>{setSearchQuery(e.target.value);setIsSearchOpen(true)}}/></form>}
            <button type="button" aria-label={shopText.search} className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#cadcf0] bg-[#f8fbff] text-[#235397] shadow-sm dark:border-[#87acd5]/55 dark:bg-[#112748] dark:text-[#cadcf0] md:border-0 md:dark:bg-transparent md:text-brand md:dark:text-brand transition-colors hover:text-gold md:h-auto md:w-auto md:bg-transparent md:shadow-none block shrink-0 cursor-pointer" onClick={() => { setIsMobileMenuOpen(false); setIsSearchOpen(!isSearchOpen); }}>
               <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </button>
            <Link to="/wishlist" className="relative text-brand hover:text-gold transition-colors hidden md:block shrink-0 cursor-pointer">
               <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"></path></svg>
               {wishlistCount > 0 && <span style={{
                  position:'absolute',top:-6,right:-8,
                  background:'linear-gradient(135deg,#b4480a,#d9580b)',
                  color:'#fff',fontSize:9,fontWeight:900,
                  minWidth:18,height:18,borderRadius:9,
                  display:'flex',alignItems:'center',justifyContent:'center',
                  padding:'0 4px',border:'2px solid #fff',
                  boxShadow:'0 2px 8px rgba(229,107,0,.4)',
                }}>{wishlistCount}</span>}
            </Link>
            <div className="relative">
            <button type="button" onClick={()=>{if(inShop && window.matchMedia('(min-width:801px)').matches && cartPopover.current?.showPopover)cartPopover.current.togglePopover();else handleCartClick()}} className="relative flex h-10 w-10 items-center justify-center rounded-full border border-[#cadcf0] bg-[#f8fbff] text-[#235397] shadow-sm dark:border-[#87acd5]/55 dark:bg-[#112748] dark:text-[#cadcf0] md:border-0 md:dark:bg-transparent md:text-brand md:dark:text-brand transition-colors hover:text-gold focus:outline-none md:h-auto md:w-auto md:bg-transparent md:shadow-none block shrink-0 cursor-pointer" aria-label={copy.cart}>
               <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
               {cartItemCount > 0 && <span style={{
                  position:'absolute',top:-6,right:-8,
                  background:'linear-gradient(135deg,#b4480a,#d9580b)',
                  color:'#fff',fontSize:9,fontWeight:900,
                  minWidth:18,height:18,borderRadius:9,
                  display:'flex',alignItems:'center',justifyContent:'center',
                  padding:'0 4px',
                  boxShadow:'0 2px 8px rgba(229,107,0,.5)',
                  border:'2px solid #fff',
                  animation: cartItemCount > 0 ? 'cartBounce .4s cubic-bezier(.34,1.56,.64,1)' : 'none',
                }}>{cartItemCount}</span>}
            </button>
            
            <div popover="auto" ref={cartPopover} className="aram-cart-peek"><strong>{copy.cart} ({cartItemCount})</strong>
              {cartItems.slice(0,3).map((item,index)=><p key={index}>{item.name?.[language] || item.name?.en} × {item.quantity} · {formatPrice(item.price*item.quantity)}</p>)}
              <Link to="/cart" onClick={()=>cartPopover.current?.hidePopover()}>{shopText.cart}</Link></div></div>
            {isAuthenticated ? (
              <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
                {user?.role === 'admin' ? (
                  <div className="flex items-center gap-1.5 sm:gap-4 shrink-0">
                    <Link to="/admin" className="hidden sm:inline text-brand text-[10px] sm:text-sm font-medium hover:text-gold transition-colors duration-300">
                      {t.admin}
                    </Link>
                    <Link to="/cashier" className="text-brand text-[10px] sm:text-sm font-medium hover:text-gold transition-colors duration-300 hidden sm:block">
                      {cashierLabel}
                    </Link>
                  </div>
                ) : user?.role === 'cashier' ? (
                  <Link to="/cashier" className="text-brand text-[10px] sm:text-sm font-medium hover:text-gold transition-colors duration-300">
                    {cashierLabel}
                  </Link>
                ) : null}
                <button type="button" onClick={handleLogout} className="hidden sm:inline text-brand hover:text-gold transition-colors duration-300 text-[10px] sm:text-sm font-medium shrink-0">
                  {t.logout}
                </button>
              </div>
            ) : (
              <Link to="/login" className="flex h-10 w-10 items-center justify-center rounded-full border border-[#cadcf0] bg-[#f8fbff] text-[#235397] shadow-sm dark:border-[#87acd5]/55 dark:bg-[#112748] dark:text-[#cadcf0] md:border-0 md:dark:bg-transparent md:text-brand md:dark:text-brand transition-colors duration-300 hover:text-gold md:h-auto md:w-auto md:bg-transparent md:shadow-none shrink-0 cursor-pointer" aria-label={copy.account}>
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"></path></svg>
              </Link>
            )}

            {/* Dark Mode Toggle */}
            <button 
              type="button"
              onClick={() => setTheme(colorTheme)}
              className="flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full border border-[#cadcf0] bg-[#f8fbff] text-[#235397] shadow-sm transition-all duration-300 hover:border-[#3869a0] hover:bg-[#cadcf0] hover:text-[#112748] dark:border-[#87acd5]/55 dark:bg-[#112748] dark:text-[#cadcf0] dark:shadow-[0_0_18px_rgba(216,173,99,0.18)] dark:hover:bg-[#87acd5] dark:hover:text-[#112748] md:h-9 md:w-9"
              aria-label={{ ar: "الوضع الليلي", tr: "Karanlık mod", en: "Dark mode" }[language] || "Dark mode"}
            >
              {colorTheme === 'light' ? (
                // Sun Icon (when currently dark, next is light)
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                // Moon Icon (when currently light, next is dark)
                <svg className="w-5 h-5 md:w-6 md:h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </button>

            {/* Mobile Hamburger Toggle */}
            <button 
              type="button"
              onClick={() => { setIsSearchOpen(false); setIsMobileMenuOpen(!isMobileMenuOpen); }}
              className="md:hidden flex h-11 w-11 items-center justify-center rounded-full bg-[#112748] text-[#eef5fc] shadow-[0_12px_24px_rgba(25,58,99,0.22)] transition-all hover:bg-[#235397] active:scale-95 shrink-0 cursor-pointer"
              aria-label={copy.menu}
            >
              {isMobileMenuOpen ? (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
              ) : (
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16"></path></svg>
              )}
            </button>
          </div>

      </div>
      </div>

      {/* Slide Down Search Bar */}
      <div className={`absolute top-full left-0 z-[130] w-full border-t border-[var(--border-color)] bg-[var(--bg-card)] shadow-md transition-all duration-300 ease-in-out transform origin-top ${isSearchOpen ? 'scale-y-100 opacity-100' : 'scale-y-0 opacity-0 pointer-events-none'}`}>
        <div className="max-w-3xl mx-auto px-4 py-6">
          <form onSubmit={handleSearchSubmit} className="relative">
            <input 
              type="text" 
              autoFocus={isSearchOpen}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={copy.searchPlaceholder}
              className="w-full border-b-2 border-brand dark:border-gray-700 text-lg py-3 pr-10 focus:outline-none focus:border-gold dark:focus:border-gold bg-[var(--bg-secondary)] dark:bg-[#1a1a1a] text-[var(--text-primary)] dark:text-gray-100 placeholder-gray-400 transition-colors"
            />
            <button type="submit" className="absolute right-2 top-4 text-brand hover:text-gold transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </button>
            <button type="button" onClick={() => setIsSearchOpen(false)} className="absolute -right-8 top-4 text-gray-400 hover:text-brand transition-colors hidden md:block">
              <span className="sr-only">{copy.close}</span>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
          </form>

          {/* Search Dropdown Results */}
          {searchResults.length > 0 && isSearchOpen && (
            <div className="mt-4 max-h-96 overflow-y-auto rounded border border-[var(--border-color)] bg-[var(--bg-card)] shadow-lg">
              <div className="border-b border-[var(--border-color)] px-4 p-2 text-xs font-bold uppercase tracking-widest text-[var(--text-secondary)]">{copy.searchResults}</div>
              {searchResults.map((prod) => {
                const img = resolveProductImage(prod, '/placeholder.svg');
                return (
                  <Link to={`/product/${prod.slug || prod._id}`} key={prod._id} onClick={() => { setIsSearchOpen(false);  }} className="flex cursor-pointer items-center gap-4 border-b border-[var(--border-color)] p-4 transition-colors last:border-0 hover:bg-[var(--bg-secondary)]">
                    <img loading="lazy" src={img} alt={prod.name?.en} className="w-12 h-12 object-cover rounded shadow-sm" />
                    <div className="flex-1">
                      <h4 className="text-sm font-medium text-brand">{language === 'ar' ? prod.name?.ar : language === 'tr' ? prod.name?.tr : prod.name?.en}</h4>
                      <p className="text-gold font-bold text-xs mt-1">{formatPrice(effectivePrice(prod))}</p>
                    </div>
                  </Link>
                );
              })}
              <div className="cursor-pointer bg-[var(--bg-secondary)] p-3 text-center transition-colors hover:opacity-90" onClick={handleSearchSubmit}>
                <span className="text-xs font-bold uppercase tracking-widest text-brand">{copy.viewAllResults}</span>
              </div>
            </div>
          )}
        </div>
      </div>
      <div className={inShop ? 'hidden' : 'aram-nav-brands xl:hidden'}>
        {navBrands.map(([name,key,ar]) => <Link key={key} to={'/brand/' + key}>{language === 'ar' ? ar : name}</Link>)}
        <Link to="/shop?offers=1">{({ ar: 'العروض', en: 'Deals', tr: 'Fırsatlar' })[language] || 'Deals'}</Link>
        <Link to="/brands">{({ ar: 'كل الماركات', en: 'All brands', tr: 'Tüm markalar' })[language] || 'All brands'}</Link>
      </div>
    </nav>

    {/* Mobile Slide-In Drawer */}
    <div 
        className={`fixed inset-0 bg-black/50 backdrop-blur-[2px] z-[135] transition-opacity duration-300 md:hidden ${isMobileMenuOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        onClick={() => setIsMobileMenuOpen(false)}
    ></div>

    <div className={`fixed top-0 bottom-0 right-0 w-[92%] max-w-[360px] rounded-l-[2rem] border-l border-[#cadcf0] bg-[linear-gradient(180deg,#f8fbff_0%,#eef5fc_100%)] dark:bg-none dark:bg-[#0a0a0a] dark:border-gold/20 shadow-2xl z-[140] transform transition-transform duration-300 ease-in-out md:hidden ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        <div className="flex justify-between items-center px-5 py-4 border-b border-gray-200 dark:border-gray-800">
          <span className="font-serif text-lg text-brand font-bold">{copy.menu}</span>
          <button type="button" onClick={() => setIsMobileMenuOpen(false)} className="text-brand hover:text-gold transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>
        
        <div className="h-[calc(100dvh-73px)] overflow-y-auto overscroll-contain px-5 py-5 flex flex-col gap-6">
          <div className="rounded-3xl border border-[var(--border-primary)]/60 bg-white/70 dark:bg-white/5 px-4 py-4 shadow-sm">
            <div className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-brand/60">
              {copy.language}
            </div>
            <div className="flex items-center gap-3">
              <button type="button" onClick={() => setLanguage('tr')} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${language === 'tr' ? 'bg-brand text-white dark:text-[#112748]' : 'bg-transparent text-brand hover:text-gold'}`}>TR</button>
              <button type="button" onClick={() => setLanguage('ar')} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${language === 'ar' ? 'bg-brand text-white dark:text-[#112748]' : 'bg-transparent text-brand hover:text-gold'}`}>AR</button>
              <button type="button" onClick={() => setLanguage('en')} className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${language === 'en' ? 'bg-brand text-white dark:text-[#112748]' : 'bg-transparent text-brand hover:text-gold'}`}>EN</button>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setTheme(colorTheme)}
            className="flex items-center justify-between rounded-3xl border border-[#cadcf0] bg-[#f8fbff] px-4 py-4 text-[#235397] shadow-sm transition-all duration-300 hover:border-[#3869a0] hover:bg-[#cadcf0] dark:border-[#87acd5]/45 dark:bg-[#112748] dark:text-[#cadcf0] dark:shadow-[0_14px_28px_rgba(0,0,0,0.18)] dark:hover:bg-[#112748]"
          >
            <span className="text-sm font-semibold uppercase tracking-[0.18em]">
              {language === 'tr' ? 'Koyu Mod' : 'Dark Mode'}
            </span>
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#235397] text-[#f8fbff] shadow-sm dark:bg-[#87acd5] dark:text-[#112748] dark:shadow-[0_0_18px_rgba(216,173,99,0.28)]">
              {colorTheme === 'light' ? (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
                </svg>
              ) : (
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
                </svg>
              )}
            </span>
          </button>

          <div className="grid grid-cols-3 gap-3">
            <Link to="/shop" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-[#cadcf0] bg-white/80 dark:border-white/15 dark:bg-white/5 px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-brand shadow-sm">
              {t.shop}
            </Link>
            <Link to="/wishlist" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-[#cadcf0] bg-white/80 dark:border-white/15 dark:bg-white/5 px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-brand shadow-sm">
              {copy.wishlist}
            </Link>
            <button type="button" onClick={handleCartClick} className="rounded-2xl border border-[#cadcf0] bg-white/80 dark:border-white/15 dark:bg-white/5 px-3 py-3 text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-brand shadow-sm">
              {copy.cart}
            </button>
          </div>

          <Link to="/" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{t.home}</Link>
          <Link to="/about" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{copy.about}</Link>
          <Link to="/shop" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{t.shop}</Link>
          <Link to="/categories" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{t.categories || 'Categories'}</Link>
          <Link to="/shop?offers=1" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{({ ar: 'العروض والخصومات', en: 'Deals & discounts', tr: 'Fırsatlar ve indirimler' })[language] || 'Deals & discounts'}</Link>
          <Link to="/brands" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{({ ar: 'الماركات', en: 'Brands', tr: 'Markalar' })[language] || ({ ar: 'الماركات', en: 'Brands', tr: 'Markalar' }).en}</Link>
          {hasSection(filled, 'playstation') && <Link to="/shop?category=playstation" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{({ ar: 'بلايستيشن وألعاب', en: 'PlayStation & gaming', tr: 'PlayStation ve oyun' })[language] || ({ ar: 'بلايستيشن وألعاب', en: 'PlayStation & gaming', tr: 'PlayStation ve oyun' }).en}</Link>}
          {hasSection(filled, 'used-phones') && <Link to="/shop?category=used-phones" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{({ ar: 'هواتف مستعملة', en: 'Used phones', tr: 'İkinci el telefonlar' })[language] || ({ ar: 'هواتف مستعملة', en: 'Used phones', tr: 'İkinci el telefonlar' }).en}</Link>}
          
          <div className="border-t border-gray-100 dark:border-gray-800 my-2"></div>
          
          <Link to="/wishlist" onClick={() => setIsMobileMenuOpen(false)} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium flex items-center justify-between text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{copy.wishlist} {wishlistCount > 0 && <span className="bg-gold text-white text-[12px] px-2 py-0.5 rounded-full">{wishlistCount}</span>}</Link>
          <button type="button" onClick={handleCartClick} className="rounded-2xl border border-transparent px-3 py-3 text-brand transition-colors font-medium text-left flex items-center justify-between w-full text-lg hover:border-[#cadcf0] hover:bg-white/65 hover:text-gold">{copy.cart} {cartItemCount > 0 && <span className="bg-gold text-white text-[12px] px-2 py-0.5 rounded-full">{cartItemCount}</span>}</button>
          
          <div className="border-t border-gray-100 dark:border-gray-800 my-2"></div>

          {isAuthenticated ? (
            <div className="rounded-3xl border border-[#cadcf0] bg-white/70 px-4 py-4 shadow-sm">
              <div className="mb-3 text-xs font-semibold uppercase tracking-[0.25em] text-brand/60">
                {copy.account}
              </div>
              <div className="flex flex-col gap-3">
                <Link
                  to={user?.role === 'admin' ? '/admin' : user?.role === 'cashier' ? '/cashier' : '/'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="rounded-2xl bg-[#112748] px-4 py-3 text-center text-sm font-semibold text-[#eef5fc] shadow-[0_12px_24px_rgba(25,58,99,0.18)]"
                >
                  {user?.role === 'admin'
                    ? (language === 'ar' ? 'لوحة الإدارة' : language === 'tr' ? 'Yönetim Paneli' : 'Admin Panel')
                    : user?.role === 'cashier'
                      ? (language === 'ar' ? 'الكاشير' : language === 'tr' ? 'Kasiyer' : 'Cashier')
                      : (language === 'ar' ? 'حسابي' : language === 'tr' ? 'Hesabım' : 'My Account')}
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    setIsMobileMenuOpen(false);
                    await handleLogout();
                  }}
                  className="rounded-2xl border border-[#87acd5] px-4 py-3 text-sm font-semibold text-brand transition-colors hover:bg-white"
                >
                  {t.logout}
                </button>
              </div>
            </div>
          ) : (
            <Link
              to="/login"
              onClick={() => setIsMobileMenuOpen(false)}
              className="rounded-3xl bg-[#112748] px-4 py-4 text-center text-sm font-semibold uppercase tracking-[0.18em] text-[#eef5fc] shadow-[0_14px_28px_rgba(25,58,99,0.18)]"
            >
              {copy.account}
            </Link>
          )}
        </div>
      </div>
    </>
  );
};

export default Navbar;
import { showcaseBrands } from '../../utils/catalog';
import { effectivePrice } from '../../utils/pricing';
