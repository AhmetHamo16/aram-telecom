export const translations = {
  en: {
    navbar: {
      home: 'Home',
      shop: 'Shop',
      categories: 'Categories',
      login: 'Login',
      register: 'Register',
      dashboard: 'Dashboard',
      logout: 'Logout',
      cart: 'Cart',
      admin: 'Admin'
    },
    auth: {
      register: {
        title: 'Create Account',
        subtitle: 'Join ARAM to manage your orders and waitlist.',
        nameLabel: 'Full Name',
        emailLabel: 'Email address',
        passwordLabel: 'Password',
        confirmPasswordLabel: 'Confirm Password',
        submitIdle: 'Create Account',
        submitLoading: 'Creating...',
        signInPrompt: 'Already have an account?',
        signInCta: 'Sign In',
        success: 'Account created successfully!',
        errors: {
          nameRequired: 'Name is required',
          emailRequired: 'Email is required',
          emailInvalid: 'Invalid email address',
          passwordRequired: 'Password is required',
          passwordMin: 'Password must be at least 6 characters',
          passwordMismatch: 'Passwords do not match'
        }
      }
    },
    home: {
      heroTitle: 'Phones, PlayStation and accessories',
      heroSubtitle: 'New and inspected used phones, PlayStation consoles and genuine accessories, with cash on delivery.',
      shopNow: 'Shop now',
      featured: 'Featured products',
      newArrivals: 'New Arrivals'
    },
    shop: {
      title: 'All products',
      filters: 'Filters',
      priceRange: 'Price Range',
      min: 'Min ($)',
      max: 'Max ($)',
      apply: 'Apply Filter',
      allCategories: 'All Categories',
      clear: 'Clear All',
      categories: 'Categories',
      showing: 'Showing {count} products',
      sortBy: 'Sort by:',
      sortNewest: 'Newest',
      sortPriceLow: 'Price: Low to High',
      sortPriceHigh: 'Price: High to Low',
      noProducts: 'No products found matching your criteria.'
    },
    product: {
      addToCart: 'Add to Cart',
      outOfStock: 'Out of Stock',
      inStock: '{n} in stock',
      onlyLeft: 'Only {n} left',
      description: 'Description',
      features: 'Key Features',
      deliveryReturns: 'Delivery & Returns'
    },
    cart: {
      title: 'Shopping Cart',
      empty: 'Your cart is empty',
      continueShopping: 'Continue Shopping',
      total: 'Total',
      checkout: 'Proceed to Checkout'
    },
    checkout: {
      title: 'Checkout',
      shippingInfo: 'Shipping Information',
      paymentInfo: 'Payment Method',
      placeOrder: 'Place Order',
      shippingAddress: 'Shipping Address',
      firstName: 'First Name',
      lastName: 'Last Name',
      emailAddress: 'Email Address',
      phoneNumber: 'Phone Number',
      countryLabel: 'Country',
      selectCountry: 'Select Country',
      address1: 'Address (neighbourhood, street, building no.)',
      address2: 'Flat no. or note for the courier (optional)',
      city: 'City',
      postalCode: 'Postal Code',
      orderSummary: 'Order Summary',
      subtotal: 'Subtotal',
      shipping: 'Shipping',
      total: 'Total',
      promoCode: 'Promo Code'
    },
    footer: {
      about: 'About ARAM',
      aboutText: 'ARAM Telecom: new and used phones, PlayStation and mobile accessories.',
      quickLinks: 'Quick Links',
      contact: 'Contact Us',
      rights: 'All rights reserved.'
    },
    admin: {
      sidebar: {
        dashboard: 'Dashboard',
        products: 'Products',
        orders: 'Orders',
        users: 'Users',
        categories: 'Categories',
        coupons: 'Coupons',
        settings: 'Settings',
        content: 'Content',
        security: 'Security',
        returnToStore: 'Return to Store',
        logout: 'Logout',
        adminPortal: 'Admin Portal'
      },
      common: {
        blocked: 'Blocked',
        add: 'Add',
        edit: 'Edit',
        delete: 'Delete',
        save: 'Save',
        cancel: 'Cancel',
        confirm: 'Confirm',
        export: 'Export',
        print: 'Print',
        search: 'Search',
        actions: 'Actions',
        status: 'Status',
        date: 'Date',
        name: 'Name',
        price: 'Price',
        stock: 'Stock',
        image: 'Image',
        description: 'Description',
        category: 'Category',
        email: 'Email',
        role: 'Role',
        active: 'Active',
        inactive: 'Inactive',
        pending: 'Pending',
        processing: 'Processing',
        shipped: 'Shipped',
        delivered: 'Delivered',
        cancelled: 'Cancelled',
        all: 'All',
        yes: 'Yes',
        no: 'No',
        success: 'Success',
        error: 'Error'
      },
      dashboard: {
        title: 'Dashboard',
        totalRevenue: 'Total Revenue',
        totalOrders: 'Total Orders',
        totalProducts: 'Total Products',
        totalUsers: 'Total Users',
        recentOrders: 'Recent Orders',
        topProducts: 'Top Products'
      },
      products: {
        title: 'Products',
        addProduct: 'Add Product',
        editProduct: 'Edit Product',
        deleteConfirm: 'Are you sure you want to delete this product?',
        sku: 'SKU',
        variants: 'Variants',
        brand: 'Brand',
        material: 'Material'
      },
      orders: {
        title: 'Order Management',
        orderId: 'Order ID',
        customer: 'Customer',
        items: 'Items',
        total: 'Total',
        paymentStatus: 'Payment',
        updateStatus: 'Update Status',
        printInvoice: 'Print Invoice',
        cancelConfirm: 'Are you sure you want to cancel this order?',
        markPaidConfirm: 'Mark this COD order as Paid?',
        trackingPrompt: 'Enter tracking number (optional):'
      },
      users: {
        name: 'Name', phone: 'Phone', email: 'Email', role: 'Role', joinDate: 'Joined', editUser: 'Edit user', orders: 'Orders', noPhone: 'No phone', roleAdmin: 'Admin', roleCashier: 'Cashier', roleCustomer: 'Customer',
        title: 'Users',
        deleteConfirm: 'Are you sure you want to delete this user?'
      },
      categories: {
        name: 'Name', image: 'Category image', editCategory: 'Edit category', keepImage: 'Leave empty to keep the current image', order: 'Order', imageCol: 'Image', noImage: 'No image', up: 'Up', down: 'Down',
        title: 'Categories',
        addCategory: 'Add Category'
      },
      coupons: {
        title: 'Coupons',
        addCoupon: 'Add Coupon',
        code: 'Code',
        discount: 'Discount',
        expiry: 'Expiry'
      },
      settings: {
        title: 'Settings'
      },
      content: {
        title: 'Content Management'
      },
      security: {
        title: 'Security'
      }
    }
  },
  ar: {
    navbar: {
      home: 'الرئيسية',
      shop: 'المتجر',
      categories: 'التصنيفات',
      login: 'تسجيل الدخول',
      register: 'حساب جديد',
      dashboard: 'حسابي',
      logout: 'تسجيل الخروج',
      cart: 'السلة',
      admin: 'المدير'
    },
    home: {
      heroTitle: 'هواتف، بلايستيشن وإكسسوارات',
      heroSubtitle: 'هواتف جديدة ومستعملة مفحوصة، أجهزة بلايستيشن وإكسسوارات أصلية مع الدفع عند الاستلام.',
      shopNow: 'تسوق الآن',
      featured: 'منتجات مميزة',
      newArrivals: 'وصل حديثاً'
    },
    shop: {
      title: 'كل المنتجات',
      filters: 'الفلاتر',
      priceRange: 'نطاق السعر',
      min: 'الحد الأدنى (₺)',
      max: 'الحد الأقصى (₺)',
      apply: 'تطبيق الفلتر',
      allCategories: 'كل الفئات',
      clear: 'مسح الكل',
      categories: 'الفئات',
      showing: 'عرض {count} منتجات',
      sortBy: 'ترتيب حسب:',
      sortNewest: 'الأحدث',
      sortPriceLow: 'السعر: من الأقل للأعلى',
      sortPriceHigh: 'السعر: من الأعلى للأقل',
      noProducts: 'لا توجد منتجات مطابقة لبحثك.'
    },
    product: {
      addToCart: 'إضافة للسلة',
      outOfStock: 'نفدت الكمية',
      description: 'الوصف',
      features: 'الميزات الرئيسية'
    },
    cart: {
      title: 'عربة التسوق',
      empty: 'عربة التسوق فارغة',
      continueShopping: 'متابعة التسوق',
      total: 'المجموع',
      checkout: 'التقدم للدفع'
    },
    checkout: {
      title: 'إتمام الطلب',
      shippingInfo: 'معلومات الشحن',
      paymentInfo: 'طريقة الدفع',
      placeOrder: 'تأكيد الطلب',
      shippingAddress: 'عنوان الشحن',
      firstName: 'الاسم الأول',
      lastName: 'اسم العائلة',
      emailAddress: 'البريد الإلكتروني',
      phoneNumber: 'رقم الهاتف',
      countryLabel: 'الدولة',
      selectCountry: 'اختر الدولة',
      address1: 'العنوان (الحي، الشارع، رقم البناء)',
      address2: 'رقم الشقة أو ملاحظة للمندوب (اختياري)',
      city: 'المدينة',
      postalCode: 'الرمز البريدي',
      orderSummary: 'ملخص الطلب',
      subtotal: 'المجموع الفرعي',
      shipping: 'الشحن',
      total: 'الإجمالي',
      promoCode: 'كود الخصم'
    },
    footer: {
      about: 'عن آرام',
      aboutText: 'آرام للاتصالات: هواتف جديدة ومستعملة، بلايستيشن وإكسسوارات موبايل.',
      quickLinks: 'روابط سريعة',
      contact: 'تواصل معنا',
      rights: 'جميع الحقوق محفوظة.'
    },
    admin: {
      sidebar: {
        dashboard: 'لوحة القيادة',
        products: 'المنتجات',
        orders: 'الطلبات',
        users: 'المستخدمين',
        categories: 'الفئات',
        coupons: 'الكوبونات',
        settings: 'الإعدادات',
        content: 'المحتوى',
        security: 'الأمان',
        returnToStore: 'العودة للمتجر',
        logout: 'تسجيل الخروج',
        adminPortal: 'بوابة الإدارة'
      },
      common: {
        blocked: 'محظور',
        add: 'إضافة',
        edit: 'تعديل',
        delete: 'حذف',
        save: 'حفظ',
        cancel: 'إلغاء',
        confirm: 'تأكيد',
        export: 'تصدير',
        print: 'طباعة',
        search: 'بحث',
        actions: 'إجراءات',
        status: 'الحالة',
        date: 'التاريخ',
        name: 'الاسم',
        price: 'السعر',
        stock: 'المخزون',
        image: 'صورة',
        description: 'الوصف',
        category: 'الفئة',
        email: 'البريد الإلكتروني',
        role: 'الدور',
        active: 'نشط',
        inactive: 'غير نشط',
        pending: 'قيد الانتظار',
        processing: 'جاري التجهيز',
        shipped: 'تم الشحن',
        delivered: 'تم التوصيل',
        cancelled: 'ملغى',
        all: 'الكل',
        yes: 'نعم',
        no: 'لا',
        success: 'نجاح',
        error: 'خطأ'
      },
      dashboard: {
        title: 'لوحة القيادة',
        totalRevenue: 'إجمالي الإيرادات',
        totalOrders: 'إجمالي الطلبات',
        totalProducts: 'إجمالي المنتجات',
        totalUsers: 'إجمالي المستخدمين',
        recentOrders: 'أحدث الطلبات',
        topProducts: 'أفضل المنتجات'
      },
      products: {
        title: 'المنتجات',
        addProduct: 'إضافة منتج',
        editProduct: 'تعديل المنتج',
        deleteConfirm: 'هل أنت متأكد من حذف هذا المنتج؟',
        sku: 'رمز المنتج',
        variants: 'المتغيرات',
        brand: 'العلامة التجارية',
        material: 'المادة'
      },
      orders: {
        title: 'إدارة الطلبات',
        orderId: 'رقم الطلب',
        customer: 'العميل',
        items: 'العناصر',
        total: 'المجموع',
        paymentStatus: 'الدفع',
        updateStatus: 'تحديث الحالة',
        printInvoice: 'طباعة الفاتورة',
        cancelConfirm: 'هل أنت متأكد من إلغاء هذا الطلب؟',
        markPaidConfirm: 'تحديد هذا الطلب (الدفع عند الاستلام) كمدفوع؟',
        trackingPrompt: 'أدخل رقم التتبع (اختياري):'
      },
      users: {
        name: 'الاسم', phone: 'الهاتف', email: 'البريد الإلكتروني', role: 'الدور', joinDate: 'تاريخ الانضمام', editUser: 'تعديل المستخدم', orders: 'الطلبات', noPhone: 'لا يوجد هاتف', roleAdmin: 'مدير', roleCashier: 'كاشير', roleCustomer: 'عميل',
        title: 'المستخدمين',
        deleteConfirm: 'هل أنت متأكد من حذف هذا المستخدم؟'
      },
      categories: {
        name: 'الاسم', image: 'صورة الفئة', editCategory: 'تعديل الفئة', keepImage: 'اتركه فارغًا للإبقاء على الصورة الحالية', order: 'الترتيب', imageCol: 'الصورة', noImage: 'بلا صورة', up: 'أعلى', down: 'أسفل',
        title: 'الفئات',
        addCategory: 'إضافة فئة'
      },
      coupons: {
        title: 'الكوبونات',
        addCoupon: 'إضافة كوبون',
        code: 'الكود',
        discount: 'الخصم',
        expiry: 'الانتهاء'
      },
      settings: {
        title: 'الإعدادات'
      },
      content: {
        title: 'إدارة المحتوى'
      },
      security: {
        title: 'الأمان'
      }
    }
  },
  tr: {
    navbar: {
      home: 'Ana Sayfa',
      shop: 'Mağaza',
      categories: 'Kategoriler',
      login: 'Giriş',
      register: 'Kayıt Ol',
      dashboard: 'Hesabım',
      logout: 'Çıkış Yap',
      cart: 'Sepet',
      admin: 'Yönetici'
    },
    home: {
      heroTitle: 'Telefon, PlayStation ve aksesuar',
      heroSubtitle: 'Yeni ve kontrol edilmiş ikinci el telefonlar, PlayStation konsolları ve orijinal aksesuarlar; kapıda ödeme ile.',
      shopNow: 'Alışverişe başla',
      featured: 'Öne çıkan ürünler',
      newArrivals: 'Yeni Gelenler'
    },
    shop: {
      title: 'Tüm ürünler',
      filters: 'Filtreler',
      priceRange: 'Fiyat Aralığı',
      min: 'Min (₺)',
      max: 'Maks (₺)',
      apply: 'Uygula',
      allCategories: 'Tüm Kategoriler',
      clear: 'Temizle',
      categories: 'Kategoriler',
      showing: '{count} ürün gösteriliyor',
      sortBy: 'Sırala:',
      sortNewest: 'En Yeni',
      sortPriceLow: 'Fiyat: Düşükten Yükseğe',
      sortPriceHigh: 'Fiyat: Yüksekten Düşüğe',
      noProducts: 'Kriterlerinize uygun ürün bulunamadı.'
    },
    product: {
      addToCart: 'Sepete Ekle',
      outOfStock: 'Stokta Yok',
      description: 'Açıklama',
      features: 'Öne Çıkan Özellikler'
    },
    cart: {
      title: 'Alışveriş Sepeti',
      empty: 'Sepetiniz boş',
      continueShopping: 'Alışverişe Devam Et',
      total: 'Toplam',
      checkout: 'Ödemeye Geç'
    },
    checkout: {
      title: 'Ödeme',
      shippingInfo: 'Teslimat Bilgileri',
      paymentInfo: 'Ödeme Yöntemi',
      placeOrder: 'Siparişi Tamamla',
      shippingAddress: 'Teslimat Adresi',
      firstName: 'Ad',
      lastName: 'Soyad',
      emailAddress: 'E-posta',
      phoneNumber: 'Telefon',
      countryLabel: 'Ülke',
      selectCountry: 'Ülke Seçin',
      address1: 'Adres (mahalle, sokak, bina no)',
      address2: 'Daire no veya kurye için not (isteğe bağlı)',
      city: 'Şehir',
      postalCode: 'Posta Kodu',
      orderSummary: 'Sipariş Özeti',
      subtotal: 'Ara Toplam',
      shipping: 'Kargo',
      total: 'Toplam',
      promoCode: 'Promosyon Kodu'
    },
    footer: {
      about: 'ARAM Hakkında',
      aboutText: 'ARAM Telecom: yeni ve ikinci el telefonlar, PlayStation ve mobil aksesuarlar.',
      quickLinks: 'Hızlı Bağlantılar',
      contact: 'İletişim',
      rights: 'Tüm hakları saklıdır.'
    },
    admin: {
      sidebar: {
        dashboard: 'Kontrol Paneli',
        products: 'Ürünler',
        orders: 'Siparişler',
        users: 'Kullanıcılar',
        categories: 'Kategoriler',
        coupons: 'Kuponlar',
        settings: 'Ayarlar',
        content: 'İçerik',
        security: 'Güvenlik',
        returnToStore: 'Mağazaya Dön',
        logout: 'Çıkış Yap',
        adminPortal: 'Yönetici Portalı'
      },
      common: {
        blocked: 'Engellendi',
        add: 'Ekle',
        edit: 'Düzenle',
        delete: 'Sil',
        save: 'Kaydet',
        cancel: 'İptal',
        confirm: 'Onayla',
        export: 'Dışa Aktar',
        print: 'Yazdır',
        search: 'Ara',
        actions: 'İşlemler',
        status: 'Durum',
        date: 'Tarih',
        name: 'İsim',
        price: 'Fiyat',
        stock: 'Stok',
        image: 'Görsel',
        description: 'Açıklama',
        category: 'Kategori',
        email: 'E-posta',
        role: 'Rol',
        active: 'Aktif',
        inactive: 'Pasif',
        pending: 'Bekliyor',
        processing: 'İşleniyor',
        shipped: 'Kargolandı',
        delivered: 'Teslim Edildi',
        cancelled: 'İptal Edildi',
        all: 'Tümü',
        yes: 'Evet',
        no: 'Hayır',
        success: 'Başarılı',
        error: 'Hata'
      },
      dashboard: {
        title: 'Kontrol Paneli',
        totalRevenue: 'Toplam Gelir',
        totalOrders: 'Toplam Siparişler',
        totalProducts: 'Toplam Ürünler',
        totalUsers: 'Toplam Kullanıcılar',
        recentOrders: 'Son Siparişler',
        topProducts: 'En İyi Ürünler'
      },
      products: {
        title: 'Ürünler',
        addProduct: 'Ürün Ekle',
        editProduct: 'Ürün Düzenle',
        deleteConfirm: 'Bu ürünü silmek istediğinize emin misiniz?',
        sku: 'SKU',
        variants: 'Varyantlar',
        brand: 'Marka',
        material: 'Materyal'
      },
      orders: {
        title: 'Sipariş Yönetimi',
        orderId: 'Sipariş ID',
        customer: 'Müşteri',
        items: 'Ürünler',
        total: 'Toplam',
        paymentStatus: 'Ödeme',
        updateStatus: 'Durumu Güncelle',
        printInvoice: 'Fatura Yazdır',
        cancelConfirm: 'Bu siparişi iptal etmek istediğinize emin misiniz?',
        markPaidConfirm: 'Bu kapıda ödemeli siparişi Ödendi olarak işaretle?',
        trackingPrompt: 'Takip numarası girin (isteğe bağlı):'
      },
      users: {
        name: 'Ad', phone: 'Telefon', email: 'E-posta', role: 'Rol', joinDate: 'Katılım', editUser: 'Kullanıcıyı düzenle', orders: 'Siparişler', noPhone: 'Telefon yok', roleAdmin: 'Yönetici', roleCashier: 'Kasiyer', roleCustomer: 'Müşteri',
        title: 'Kullanıcılar',
        deleteConfirm: 'Bu kullanıcıyı silmek istediğinize emin misiniz?'
      },
      categories: {
        name: 'Ad', image: 'Kategori görseli', editCategory: 'Kategoriyi düzenle', keepImage: 'Mevcut görseli korumak için boş bırakın', order: 'Sıra', imageCol: 'Görsel', noImage: 'Görsel yok', up: 'Yukarı', down: 'Aşağı',
        title: 'Kategoriler',
        addCategory: 'Kategori Ekle'
      },
      coupons: {
        title: 'Kuponlar',
        addCoupon: 'Kupon Ekle',
        code: 'Kod',
        discount: 'İndirim',
        expiry: 'Bitiş'
      },
      settings: {
        title: 'Ayarlar'
      },
      content: {
        title: 'İçerik Yönetimi'
      },
      security: {
        title: 'Güvenlik'
      }
    }
  }
};
