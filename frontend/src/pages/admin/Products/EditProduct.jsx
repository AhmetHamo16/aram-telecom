import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productService } from '../../../services/productService';
import { categoryService } from '../../../services/categoryService';
import { PhonePicker } from '../../../components/product/Compatibility';
import DeviceSpecFields from '../../../components/product/DeviceSpecFields';
import { deviceSpecsPayload } from '../../../utils/deviceSpecs';
import { catalogSection, phoneBrands } from '../../../utils/catalog';
import ShopSpecFields from '../../../components/product/ShopSpecFields';
import Loader from '../../../components/shared/Loader';
import useTranslation from '../../../hooks/useTranslation';
import TranslateFromArabic from '../../../components/product/TranslateFromArabic';
import { splitColors } from '../../../utils/colors';
import ImageColorSelect from '../../../components/product/ImageColorSelect';
import toast from 'react-hot-toast';
import { generateBarcode as newBarcode, isValidBarcode, normalizeBarcode } from '../../../utils/barcode';
import { apiErrorMessage } from '../../../utils/apiErrors';
import { getProductFallbackImage, resolveAssetUrl } from '../../../utils/assets';

const EditProduct = () => {
  const { t, language } = useTranslation('admin');
  const { id } = useParams();
  const navigate = useNavigate();
  const currencySymbol = '₺';
  const slugify = (value = '') =>
    String(value)
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
  const copy = {
    en: {
      tabs: { general: 'General', specs: 'Specifications', variants: 'Variants & Stock', images: 'Images', seo: 'SEO' },
      basicDetails: 'Basic Details',
      nameEn: 'Name (EN)',
      nameAr: 'Name (AR)',
      nameTr: 'Name (TR)',
      descEn: 'Description (EN)',
      descAr: 'Description (AR)',
      descTr: 'Description (TR)',
      category: 'Category *',
      basePrice: 'Base Price',
      salePrice: 'Sale Price',
      costPrice: 'Cost Price',
      select: 'Select...',
      baseSku: 'Base SKU',
      barcode: 'Barcode For POS',
      barcodeHint: 'This barcode will be used directly by the cashier for fast sales and scanner lookup.',
      barcodePlaceholder: 'Use scanner code or generate a new one',
      generateBarcode: 'Generate Barcode',
      publishNow: 'Publish Immediately',
      featureHomepage: 'Feature on Homepage',
      productBadges: 'Product Badges',
      specifications: 'Specifications',
      variantsTitle: 'Product Variants',
      addVariant: 'Add Variant',
      noVariants: 'No variants created. The product will use base parameters.',
      warehouseQty: 'Warehouse Quantity',
      stockHint: 'If stock becomes 1 or 2 pieces, the admin dashboard will raise an alert automatically.',
      color: 'Color *',
      size: 'Capacity / edition *',
      sku: 'SKU *',
      stockQty: 'Stock Qty *',
      remove: 'Remove',
      mediaGallery: 'Media Gallery',
      noImages: 'No images selected.',
      thumbnail: 'Thumbnail',
      newLabel: 'NEW',
      seoTitle: 'Search Engine Optimization',
      metaTitle: 'Meta Title',
      metaDescription: 'Meta Description',
      urlSlug: 'URL Slug',
      autoSlug: 'Auto-generated from English name',
      brand: 'Brand',
      weight: 'Weight (kg)',
      barcodeField: 'Barcode',
      origin: 'Country of Origin',
      colors: 'Available Colors (one per line)',
      sizes: 'Capacities / editions (comma separated)',
      colorsPlaceholder: 'Black\nBlue\nTitanium',
      sizesPlaceholder: '128GB, 256GB, 512GB',
      failedEdit: 'Failed to edit product',
      failedFetch: 'Failed fetching product details',
      requiredName: 'Enter the product name in at least one language.',
      requiredDescription: 'Enter a description in at least one language.',
      requiredPrice: 'Base price is required.',
      requiredCategory: 'Please choose a category.',
      duplicateSku: 'This SKU already exists. A unique SKU is required.',
    },
    ar: {
      tabs: { general: 'عام', specs: 'المواصفات', variants: 'المتغيرات والمخزون', images: 'الصور', seo: 'السيو' },
      basicDetails: 'البيانات الأساسية',
      nameEn: 'الاسم (EN)',
      nameAr: 'الاسم (AR)',
      nameTr: 'الاسم (TR)',
      descEn: 'الوصف (EN)',
      descAr: 'الوصف (AR)',
      descTr: 'الوصف (TR)',
      category: 'الفئة *',
      basePrice: 'السعر الأساسي',
      salePrice: 'سعر التخفيض',
      costPrice: 'سعر التكلفة',
      select: 'اختر...',
      baseSku: 'رمز SKU الأساسي',
      barcode: 'باركود لنقطة البيع',
      barcodeHint: 'سيُستخدم هذا الباركود مباشرة من قبل الكاشير لتسريع البيع والبحث عبر الماسح.',
      barcodePlaceholder: 'استخدم رمز الماسح أو أنشئ واحدًا جديدًا',
      generateBarcode: 'إنشاء باركود',
      publishNow: 'نشر مباشرة',
      featureHomepage: 'إظهاره في الصفحة الرئيسية',
      productBadges: 'شارات المنتج',
      specifications: 'المواصفات',
      variantsTitle: 'متغيرات المنتج',
      addVariant: 'إضافة متغير',
      noVariants: 'لا توجد متغيرات بعد. سيستخدم المنتج الإعدادات الأساسية.',
      warehouseQty: 'كمية المستودع',
      stockHint: 'إذا أصبح المخزون 1 أو 2 فستظهر تنبيه تلقائيًا في لوحة الإدارة.',
      color: 'اللون *',
      size: 'السعة / الإصدار *',
      sku: 'رمز SKU *',
      stockQty: 'كمية المخزون *',
      remove: 'حذف',
      mediaGallery: 'معرض الصور',
      noImages: 'لا توجد صور محددة.',
      thumbnail: 'الصورة الرئيسية',
      newLabel: 'جديد',
      seoTitle: 'تهيئة محركات البحث',
      metaTitle: 'عنوان الميتا',
      metaDescription: 'وصف الميتا',
      urlSlug: 'الرابط المختصر',
      autoSlug: 'يُنشأ تلقائيًا من الاسم الإنجليزي',
      brand: 'العلامة التجارية',
      weight: 'الوزن (كغ)',
      barcodeField: 'الباركود',
      origin: 'بلد المنشأ',
      colors: 'الألوان المتاحة (كل لون بسطر)',
      sizes: 'السعات / الإصدارات المتاحة (مفصولة بفواصل)',
      colorsPlaceholder: 'أسود\nأزرق\nتيتانيوم',
      sizesPlaceholder: '128GB, 256GB, 512GB',
      failedEdit: 'فشل في تعديل المنتج',
      failedFetch: 'تعذر تحميل بيانات المنتج',
      requiredName: 'اكتب اسم المنتج بلغة واحدة على الأقل.',
      requiredDescription: 'اكتب وصف المنتج بلغة واحدة على الأقل.',
      requiredPrice: 'السعر الأساسي مطلوب.',
      requiredCategory: 'يرجى اختيار الفئة.',
      duplicateSku: 'رمز SKU مستخدم بالفعل. يجب أن يكون رمز SKU فريدًا.',
    },
    tr: {
      tabs: { general: 'Genel', specs: 'Özellikler', variants: 'Varyantlar ve Stok', images: 'Görseller', seo: 'SEO' },
      basicDetails: 'Temel Bilgiler',
      nameEn: 'Ad (EN)',
      nameAr: 'Ad (AR)',
      nameTr: 'Ad (TR)',
      descEn: 'Açıklama (EN)',
      descAr: 'Açıklama (AR)',
      descTr: 'Açıklama (TR)',
      category: 'Kategori *',
      basePrice: 'Temel Fiyat',
      salePrice: 'İndirimli Fiyat',
      costPrice: 'Maliyet Fiyatı',
      select: 'Seç...',
      baseSku: 'Temel SKU',
      barcode: 'POS İçin Barkod',
      barcodeHint: 'Bu barkod, kasiyer tarafında hızlı satış ve tarayıcı araması için doğrudan kullanılacaktır.',
      barcodePlaceholder: 'Tarayıcı kodunu kullanın veya yeni bir tane oluşturun',
      generateBarcode: 'Barkod Üret',
      publishNow: 'Hemen Yayınla',
      featureHomepage: 'Ana sayfada öne çıkar',
      productBadges: 'Ürün Rozetleri',
      specifications: 'Özellikler',
      variantsTitle: 'Ürün Varyantları',
      addVariant: 'Varyant Ekle',
      noVariants: 'Henüz varyant yok. Ürün temel parametrelerle kullanılacak.',
      warehouseQty: 'Depo Adedi',
      stockHint: 'Stok 1 veya 2 adede düştüğünde yönetim paneli otomatik uyarı verir.',
      color: 'Renk *',
      size: 'Kapasite / sürüm *',
      sku: 'SKU *',
      stockQty: 'Stok Adedi *',
      remove: 'Kaldır',
      mediaGallery: 'Medya Galerisi',
      noImages: 'Seçili görsel yok.',
      thumbnail: 'Kapak Görseli',
      newLabel: 'YENİ',
      seoTitle: 'Arama Motoru Optimizasyonu',
      metaTitle: 'Meta Başlığı',
      metaDescription: 'Meta Açıklaması',
      urlSlug: 'URL Slug',
      autoSlug: 'İngilizce addan otomatik oluşturulur',
      brand: 'Marka',
      weight: 'Ağırlık (kg)',
      barcodeField: 'Barkod',
      origin: 'Menşei',
      colors: 'Mevcut Renkler (her satıra bir renk)',
      sizes: 'Kapasiteler / sürümler (virgülle ayırın)',
      colorsPlaceholder: 'Siyah\nMavi\nTitanyum',
      sizesPlaceholder: '128GB, 256GB, 512GB',
      failedEdit: 'Ürün düzenlenemedi',
      failedFetch: 'Ürün verileri yüklenemedi',
      requiredName: 'Ürün adını en az bir dilde yazın.',
      requiredDescription: 'Açıklamayı en az bir dilde yazın.',
      requiredPrice: 'Temel fiyat gereklidir.',
      requiredCategory: 'Lütfen bir kategori seçin.',
      duplicateSku: 'Bu SKU zaten kullanılıyor. SKU benzersiz olmalıdır.',
    },
  }[language] || {
    tabs: { general: 'General', specs: 'Specifications', variants: 'Variants & Stock', images: 'Images', seo: 'SEO' },
    basicDetails: 'Basic Details',
    nameEn: 'Name (EN)',
    nameAr: 'Name (AR)',
    nameTr: 'Name (TR)',
    descEn: 'Description (EN)',
    descAr: 'Description (AR)',
    descTr: 'Description (TR)',
    category: 'Category *',
    basePrice: 'Base Price',
    salePrice: 'Sale Price',
    costPrice: 'Cost Price',
    select: 'Select...',
    baseSku: 'Base SKU',
    barcode: 'Barcode For POS',
    barcodeHint: 'This barcode will be used directly by the cashier for fast sales and scanner lookup.',
    barcodePlaceholder: 'Use scanner code or generate a new one',
    generateBarcode: 'Generate Barcode',
    publishNow: 'Publish Immediately',
    featureHomepage: 'Feature on Homepage',
    productBadges: 'Product Badges',
    specifications: 'Specifications',
    variantsTitle: 'Product Variants',
    addVariant: 'Add Variant',
    noVariants: 'No variants created. The product will use base parameters.',
    warehouseQty: 'Warehouse Quantity',
    stockHint: 'If stock becomes 1 or 2 pieces, the admin dashboard will raise an alert automatically.',
    color: 'Color *',
    size: 'Capacity / edition *',
    sku: 'SKU *',
    stockQty: 'Stock Qty *',
    remove: 'Remove',
    mediaGallery: 'Media Gallery',
    noImages: 'No images selected.',
    thumbnail: 'Thumbnail',
    newLabel: 'NEW',
    seoTitle: 'Search Engine Optimization',
    metaTitle: 'Meta Title',
    metaDescription: 'Meta Description',
    urlSlug: 'URL Slug',
    autoSlug: 'Auto-generated from English name',
    brand: 'Brand',
    weight: 'Weight (kg)',
    barcodeField: 'Barcode',
    origin: 'Country of Origin',
    colors: 'Available Colors (one per line)',
    sizes: 'Capacities / editions (comma separated)',
    colorsPlaceholder: 'Black\nBlue\nTitanium',
    sizesPlaceholder: '128GB, 256GB, 512GB',
    failedEdit: 'Failed to edit product',
    failedFetch: 'Failed fetching product details',
    requiredName: 'Enter the product name in at least one language.',
    requiredDescription: 'Enter a description in at least one language.',
    requiredPrice: 'Base price is required.',
    requiredCategory: 'Please choose a category.',
    duplicateSku: 'This SKU already exists. A unique SKU is required.',
  };
  const [fetching, setFetching] = useState(true);
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState([]);
  const [activeTab, setActiveTab] = useState('general');
  
  const [formData, setFormData] = useState({
    nameEn: '', nameAr: '', nameTr: '',
    descEn: '', descAr: '', descTr: '',
    price: '', salePrice: '', costPrice: '',
    category: '', 
    sku: '', slug: '',
    stock: 0,
    isActive: true, isFeatured: false, storeOnly: false,
    badges: [],
    
    // Specs
    brand: '', barcode: '', storage: '', ram: '', condition: '', installment: '',
    model: '', warranty: '', batteryHealth: '', platform: '', edition: '', boxContents: '', origin: '', weight: '',
    
    // SEO
    metaTitle: '', metaDescription: ''
  });

  const [compatiblePhones, setCompatiblePhones] = useState([]);
  const selectedSection = catalogSection({ category: categories.find(c => c._id === formData.category), condition: formData.condition });
  const [availableColors, setAvailableColors] = useState('');
  const [availableSizes, setAvailableSizes] = useState('');
  
  const [variants, setVariants] = useState([]);
  const [images, setImages] = useState([]);
  const [newImageColors, setNewImageColors] = useState([]);
  const [existingImages, setExistingImages] = useState([]);
  const acceptedImageTypes = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']);
  const acceptedImageExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.jfif', '.avif'];

  const getCategoryLabel = (category) => {
    const en = category?.name?.en || 'Unnamed';
    const ar = category?.name?.ar || '';
    const tr = category?.name?.tr || '';
    return [en, ar, tr].filter(Boolean).join(' / ');
  };

  useEffect(() => {
    const fetchInitData = async () => {
      try {
        setFetching(true);
        const [catRes, prodRes] = await Promise.all([
          categoryService.getCategories(true),
          productService.getProductBySlug(id) // Finds by ID or Slug due to backend architecture
        ]);
        
        setCategories(catRes.data || []);
        const p = prodRes.data;
        
        setFormData({
          nameEn: p.name?.en || '',
          nameAr: p.name?.ar || '',
          nameTr: p.name?.tr || '',
          descEn: p.description?.en || '',
          descAr: p.description?.ar || '',
          descTr: p.description?.tr || '',
          price: p.price || '',
          salePrice: p.salePrice || '',
          costPrice: p.costPrice || '',
          category: p.category?._id || p.category || '',
          sku: p.sku || '',
          slug: p.slug || '',
          stock: p.stock || 0,
          isActive: p.isActive ?? true,
          isFeatured: p.isFeatured ?? false,
          storeOnly: !!p.storeOnly,
          badges: p.badges || [],

          brand: p.brand || p.specs?.brand || '',
          storage: p.specs?.storage || '',
          ram: p.specs?.ram || '',
          condition: p.condition || p.specs?.condition || '',
          installment: p.specs?.installmentAvailable == null ? '' : p.specs.installmentAvailable ? 'yes' : 'no',
          barcode: p.specs?.barcode || '',
          model: p.specs?.model || '',
          warranty: p.specs?.warranty || '',
          batteryHealth: p.specs?.batteryHealth ?? '',
          platform: p.specs?.platform || '',
          edition: p.specs?.edition || '',
          boxContents: p.specs?.boxContents || '',
          origin: p.specs?.origin || '',
          weight: p.specs?.weight || '',

          metaTitle: p.seo?.metaTitle || '',
          metaDescription: p.seo?.metaDescription || ''
        });

        setCompatiblePhones(p.specs?.compatiblePhones || []);
        setAvailableColors(splitColors(p.availableColors || []).join('\n'));
        setAvailableSizes(p.availableSizes ? p.availableSizes.join(', ') : '');
        setVariants(p.variants || []);
        setExistingImages(p.images || []);

      } catch (error) {
        console.error("Failed to load product", error);
        toast.error(copy.failedFetch);
      } finally {
        setFetching(false);
      }
    };
    fetchInitData();
    // Loads once per product: switching the language must not reload it and discard unsaved edits.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const handleChange = (e) => {
    const { name, type, checked, value: inputValue } = e.target;
    const value = type === 'checkbox' ? checked : inputValue;
    
    if (name === 'nameEn') {
      const autoSlug = slugify(inputValue);
      setFormData(prev => ({ ...prev, [name]: value, slug: autoSlug }));
    } else {
      setFormData(prev => ({ ...prev, [name]: value }));
    }
  };


  const generateBarcode = () => setFormData((prev) => ({ ...prev, barcode: newBarcode() }));

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files || []);
    const validFiles = [];

    selectedFiles.forEach((file) => {
      const fileName = String(file.name || '').toLowerCase();
      const hasAcceptedExtension = acceptedImageExtensions.some((extension) => fileName.endsWith(extension));

      if (acceptedImageTypes.has(file.type) || hasAcceptedExtension) {
        validFiles.push(file);
        return;
      }

      toast.error(`Unsupported image format: ${file.name}. Please use JPG, PNG, WEBP, GIF, or AVIF.`);
    });

    if (validFiles.length) {
      setImages((current) => [...current, ...validFiles]);
      setNewImageColors((current) => [...current, ...validFiles.map(() => '')]);
    }

    e.target.value = '';
  };
  const removeExistingImage = (index) => setExistingImages(existingImages.filter((_, i) => i !== index));
  const removeNewImage = (index) => {
    setImages(images.filter((_, i) => i !== index));
    setNewImageColors(newImageColors.filter((_, i) => i !== index));
  };
  const setExistingImageColor = (index, color) => setExistingImages((list) => list.map((img, i) => (i === index ? { ...img, color } : img)));
  const imageColorOptions = splitColors([availableColors, ...variants.map((v) => v.color)]);


  const addVariant = () => {
    setVariants([...variants, { color: '', size: 'Standard', sku: `OPT-${crypto.randomUUID().slice(0, 8)}`, stock: 0, salePrice: '' }]);
  };
  
  const updateVariant = (index, field, value) => {
    const newVariants = [...variants];
    newVariants[index][field] = value;
    setVariants(newVariants);
  };

  const removeVariant = (index) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const toggleBadge = (badge) => {
    const current = formData.badges;
    if (current.includes(badge)) {
      setFormData({ ...formData, badges: current.filter(b => b !== badge) });
    } else {
      setFormData({ ...formData, badges: [...current, badge] });
    }
  };

  const getFriendlyError = (error) => {
    if (error?.response?.data?.code) return apiErrorMessage(error, language, copy.failedEdit);
    const message = error?.response?.data?.message || '';
    if (message.includes('duplicate key error') && message.includes('sku')) return copy.duplicateSku;
    if (message.includes('description.en')) return copy.requiredDescription;
    if (message.includes('name.en')) return copy.requiredName;
    if (message.includes('price')) return copy.requiredPrice;
    if (message.includes('category')) return copy.requiredCategory;
    return message || copy.failedEdit;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const formCodes = [formData.barcode, ...variants.map((v) => v.barcode)].map(normalizeBarcode).filter(Boolean);
    if (formCodes.some((code) => !isValidBarcode(code)) || new Set(formCodes).size !== formCodes.length) {
      const code = formCodes.some((item) => !isValidBarcode(item)) ? 'INVALID_BARCODE' : 'BARCODE_TAKEN';
      toast.error(apiErrorMessage({ response: { data: { code } } }, language, code));
      return;
    }
    const firstOf = (...values) => values.map((v) => String(v || '').trim()).find(Boolean) || '';
    const nameEn = firstOf(formData.nameEn, formData.nameAr, formData.nameTr);
    const descEn = firstOf(formData.descEn, formData.descAr, formData.descTr);
    if (!nameEn) return toast.error(copy.requiredName);
    if (!descEn) return toast.error(copy.requiredDescription);
    if (!String(formData.price).trim()) return toast.error(copy.requiredPrice);
    if (!formData.category) return toast.error(copy.requiredCategory);
    setLoading(true);
    try {
      const data = new FormData();
      
      const finalSlug = formData.slug || slugify(formData.nameEn || formData.nameTr) || `product-${Date.now().toString(36)}`;
      const finalSku = formData.sku || `SKU-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

      data.append('name[en]', nameEn);
      if (formData.nameAr) data.append('name[ar]', formData.nameAr);
      if (formData.nameTr) data.append('name[tr]', formData.nameTr);
      
      data.append('description[en]', descEn);
      if (formData.descAr) data.append('description[ar]', formData.descAr);
      if (formData.descTr) data.append('description[tr]', formData.descTr);
      
      data.append('price', formData.price);
      data.append('salePrice', formData.salePrice ?? '');
      if (formData.costPrice !== '') data.append('costPrice', formData.costPrice);
      data.append('stock', formData.stock || 0);
      data.append('sku', finalSku);
      data.append('slug', finalSlug);
      if (formData.category) data.append('category', formData.category);
      data.append('isActive', formData.isActive);
      data.append('isFeatured', formData.isFeatured);
      data.append('storeOnly', formData.storeOnly);
      
      data.append('seo', JSON.stringify({ 
        metaTitle: formData.metaTitle, 
        metaDescription: formData.metaDescription,
        slug: finalSlug
      }));

      data.append('specs', JSON.stringify({
        brand: formData.brand.trim(),
        storage:formData.storage, ram:formData.ram, condition:formData.condition || undefined, installmentAvailable:formData.installment ? formData.installment === 'yes' : undefined,
        compatiblePhones,
        barcode: normalizeBarcode(formData.barcode),
        ...deviceSpecsPayload(formData),
      }));

      data.append('badges', JSON.stringify(formData.badges));
      
      const colorsArr = splitColors(availableColors);
      const sizesArr = availableSizes.split(',').map(s => s.trim()).filter(Boolean);
      data.append('availableColors', JSON.stringify(colorsArr));
      data.append('availableSizes', JSON.stringify(sizesArr));
      
      const cleanVariants = variants.map(v => ({
        ...v,
        stock: Number(v.stock),
        salePrice: v.salePrice ? Number(v.salePrice) : undefined
      }));
      data.append('variants', JSON.stringify(cleanVariants));
      
      // Handle Existing Images
      if (existingImages.length === 0) {
         data.append('clearImages', 'true');
      } else {
         data.append('existingImages', JSON.stringify(existingImages));
      }
      if (images.length > 0) {
        for(let i = 0; i < images.length; i++) {
          data.append('images', images[i]);
        }
        data.append('newImageColors', JSON.stringify(images.map((_, i) => newImageColors[i] || '')));
      }
      
      console.log("--- EDIT FORM DATA ENTRIES ---");
      for (let pair of data.entries()) {
        console.log(pair[0] + ': ' + pair[1]);
      }
      
      await productService.updateProduct(id, data);
      navigate('/admin/products');
    } catch (error) {
      console.error("Failed to edit product", error);
      toast.error(getFriendlyError(error));
    } finally {
      setLoading(false);
    }
  };

  const tabs = [
    { id: 'general', label: copy.tabs.general },
    { id: 'specs', label: copy.tabs.specs },
    { id: 'variants', label: copy.tabs.variants },
    { id: 'images', label: copy.tabs.images },
    { id: 'seo', label: copy.tabs.seo },
  ];

  if (fetching) return <Loader />;

  return (
    <div className="max-w-5xl mx-auto pb-12">
      <div className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
        <Link to="/admin/products" className="hover:text-black transition-colors">{t?.products?.title || 'Products'}</Link>
        <span>/</span>
        <span className="text-black font-medium">{t?.products?.editProduct || 'Edit Enterprise Product'}</span>
      </div>

      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-serif text-black">{t?.products?.editProduct || 'Edit Required Fields'}</h1>
        <button type="submit" form="productForm" disabled={loading} className="px-8 py-3 bg-black text-white text-sm font-medium hover:bg-gold transition-colors shadow-sm disabled:opacity-50">
          {loading ? '...' : t?.common?.save || 'Update Product'}
        </button>
      </div>

      <div className="flex space-x-1 border-b border-gray-200 mb-8 overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
              activeTab === tab.id ? 'border-black text-black' : 'border-transparent text-gray-500 hover:text-black border-none'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <form className="space-y-8" id="productForm" onSubmit={handleSubmit}>
        {/* --- GENERAL TAB --- */}
        {activeTab === 'general' && (
          <div className="space-y-6 bg-white p-6 rounded shadow-sm border border-gray-100 animate-fadeIn">
            <h2 className="text-lg font-medium text-black mb-4">{copy.basicDetails}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{copy.nameEn}</label>
                <input type="text" name="nameEn" value={formData.nameEn} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{copy.nameAr}</label>
                <input type="text" name="nameAr" value={formData.nameAr} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black text-right" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{copy.nameTr}</label>
                <input type="text" name="nameTr" value={formData.nameTr} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
              </div>
            </div>
            
            <div className="flex justify-end">
              <TranslateFromArabic formData={formData} setFormData={setFormData} language={language} slugify={null} />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{copy.descEn}</label>
              <textarea rows="4" name="descEn" value={formData.descEn} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black"></textarea>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{copy.descAr}</label>
                <textarea rows="4" name="descAr" value={formData.descAr} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black text-right"></textarea>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">{copy.descTr}</label>
                <textarea rows="4" name="descTr" value={formData.descTr} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black"></textarea>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{copy.category}</label>
                  <select required name="category" value={formData.category} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black bg-white">
                    <option value="">{copy.select}</option>
                    {categories.map(cat => (
                      <option key={cat._id} value={cat._id}>{getCategoryLabel(cat)}</option>
                    ))}
                  </select>
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{copy.baseSku}</label>
                  <input type="text" name="sku" value={formData.sku} onChange={handleChange} placeholder={{ ar: 'اختياري، يُنشأ تلقائيًا', en: 'Optional, auto-generated', tr: 'İsteğe bağlı, otomatik' }[language] || 'Optional, auto-generated'} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{`${copy.basePrice} (${currencySymbol}) *`}</label>
                  <input required type="number" name="price" value={formData.price} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{`${copy.salePrice} (${currencySymbol})`}</label>
                  <input type="number" name="salePrice" value={formData.salePrice} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
               </div>
               <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{`${copy.costPrice} (${currencySymbol})`}</label>
                  <input type="number" name="costPrice" value={formData.costPrice} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
               </div>
            </div>

            <div className="rounded-2xl border border-[#d6e2f1] bg-[#f3f7fc] p-5">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex-1">
                  <label className="block text-sm font-medium text-gray-700 mb-2">{copy.barcode}</label>
                  <input type="text" name="barcode" value={formData.barcode} onChange={handleChange} placeholder={copy.barcodePlaceholder} className="w-full border border-gray-300 bg-white p-3 text-sm focus:outline-none focus:border-black" />
                  <p className="mt-2 text-xs text-gray-500">{copy.barcodeHint}</p>
                </div>
                <button type="button" onClick={generateBarcode} className="rounded-xl border border-black px-4 py-3 text-sm font-medium text-black transition-colors hover:bg-black hover:text-white">
                  {copy.generateBarcode}
                </button>
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex flex-wrap gap-6">
               <label className="flex items-center space-x-2">
                 <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="accent-black w-4 h-4" />
                 <span className="text-sm font-medium text-gray-700">{copy.publishNow}</span>
               </label>
               <label className="flex items-center space-x-2">
                 <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="accent-black w-4 h-4" />
                 <span className="text-sm font-medium text-gray-700">{copy.featureHomepage}</span>
               </label>
               <label className="flex items-center space-x-2">
                 <input type="checkbox" name="storeOnly" checked={formData.storeOnly} onChange={handleChange} className="accent-[#b4480a] w-4 h-4" />
                 <span className="text-sm font-medium text-[#b4480a]">{{ ar: 'للمحل فقط (يبيعه الكاشير ولا يظهر في المتجر الإلكتروني)', tr: 'Sadece mağaza (kasada satılır, online mağazada görünmez)', en: 'Store only (sold at the till, hidden from the online shop)' }[language] || 'Store only'}</span>
               </label>
            </div>

            <div className="pt-4 border-t border-gray-100">
               <label className="block text-sm font-medium text-gray-700 mb-3">{copy.productBadges}</label>
               <div className="flex gap-4">
                 {['Featured', 'New', 'Sale', 'Best Seller'].map(badge => (
                   <button
                     key={badge}
                     type="button"
                     onClick={() => toggleBadge(badge)}
                     className={`px-3 py-1 text-xs border rounded-full transition-colors ${formData.badges.includes(badge) ? 'bg-black text-white border-black' : 'bg-gray-50 text-gray-600 border-gray-200 hover:border-black'}`}
                   >
                     {({ ar: { Featured: 'مميز', New: 'جديد', Sale: 'تخفيض', 'Best Seller': 'الأكثر مبيعًا' }, tr: { Featured: 'Öne çıkan', New: 'Yeni', Sale: 'İndirim', 'Best Seller': 'Çok satan' } }[language] || {})[badge] || badge}
                   </button>
                 ))}
               </div>
            </div>
          </div>
        )}

        {/* --- SPECS TAB --- */}
        {activeTab === 'specs' && (
          <div className="space-y-6 bg-white p-6 rounded shadow-sm border border-gray-100 animate-fadeIn">
             <h2 className="text-lg font-medium text-black mb-4">{copy.specifications}</h2>
             <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                <div>
                  <label htmlFor="product-brand" className="block text-sm font-medium text-gray-700 mb-2">{copy.brand}</label>
                  <input id="product-brand" list="phone-brands" name="brand" placeholder="Samsung, iPhone, Xiaomi…" value={formData.brand} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
                  <datalist id="phone-brands">{phoneBrands.map(([name]) => <option key={name} value={name} />)}</datalist>
                  <ShopSpecFields language={language} form={formData} onChange={handleChange} />
                  {['cases','accessories','chargers','audio','power-banks'].includes(selectedSection) &&
                    <PhonePicker language={language} value={compatiblePhones} onChange={setCompatiblePhones} />}
                </div>
             </div>

             <div className="pt-6 border-t border-gray-100">
               <DeviceSpecFields language={language} form={formData} onChange={handleChange} section={selectedSection} />
             </div>

             <div className="pt-6 border-t border-gray-100 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{copy.colors}</label>
                  <textarea rows="4" value={availableColors} onChange={(e) => setAvailableColors(e.target.value)} placeholder={copy.colorsPlaceholder} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black"></textarea>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">{copy.sizes}</label>
                  <input type="text" value={availableSizes} onChange={(e) => setAvailableSizes(e.target.value)} placeholder={copy.sizesPlaceholder} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
                </div>
             </div>
          </div>
        )}

        {/* --- VARIANTS TAB --- */}
        {activeTab === 'variants' && (
          <div className="space-y-6 bg-white p-6 rounded shadow-sm border border-gray-100 animate-fadeIn">
            <div className="flex justify-between items-center mb-4">
               <h2 className="text-lg font-medium text-black">{copy.variantsTitle}</h2>
               <button type="button" onClick={addVariant} className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-sm font-medium text-black rounded transition-colors">
                  + {({ ar: 'إضافة لون وسعة', en: 'Add color and capacity', tr: 'Renk ve kapasite ekle' })[language]}
               </button>
            </div>
            
            {variants.length === 0 ? (
               <div className="space-y-4">
                 <p className="text-sm text-gray-500 italic p-4 border border-dashed text-center">{copy.noVariants}</p>
                 <div className="max-w-sm">
                   <label className="block text-sm font-medium text-gray-700 mb-2">{copy.warehouseQty}</label>
                   <input type="number" min="0" name="stock" value={formData.stock} onChange={handleChange} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
                   <p className="mt-2 text-xs text-gray-500">{copy.stockHint}</p>
                 </div>
               </div>
            ) : (
               <div className="space-y-4">
                 {variants.map((variant, i) => (
                   <div key={i} className="flex flex-wrap md:flex-nowrap gap-4 items-end bg-gray-50 p-4 border border-gray-200 rounded relative">
                      <div className="w-full md:w-1/6">
                        <label className="block text-xs font-medium text-gray-700 mb-1">{copy.color}</label>
                        <input required type="text" value={variant.color} onChange={(e) => updateVariant(i, 'color', e.target.value)} className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black" />
                      </div>
                      <div className="w-full md:w-1/6">
                        <label className="block text-xs font-medium text-gray-700 mb-1">{({ ar: 'السعة أو المقاس', en: 'Storage or size', tr: 'Kapasite veya beden' })[language]}</label>
                        <input required type="text" value={variant.size} onChange={(e) => updateVariant(i, 'size', e.target.value)} className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black" />
                      </div>
                      <div className="w-full md:w-1/6">
                        <label className="block text-xs font-medium text-gray-700 mb-1">{copy.sku}</label>
                        <input required type="text" value={variant.sku} onChange={(e) => updateVariant(i, 'sku', e.target.value)} className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black" />
                      </div>
                      <div className="w-full md:w-1/6">
                        <label className="block text-xs font-medium text-gray-700 mb-1">{({ ar: 'باركود الخيار', en: 'Option barcode', tr: 'Seçenek barkodu' })[language]}</label>
                        <div className="flex gap-1">
                          <input type="text" dir="ltr" value={variant.barcode || ''} onChange={(e) => updateVariant(i, 'barcode', normalizeBarcode(e.target.value))} className="w-full min-w-0 border border-gray-300 p-2 font-mono text-sm focus:outline-none focus:border-black" />
                          <button type="button" onClick={() => updateVariant(i, 'barcode', newBarcode())} title={copy.generateBarcode} aria-label={copy.generateBarcode} className="shrink-0 border border-gray-300 px-2 text-xs font-bold hover:bg-gray-100">+</button>
                        </div>
                      </div>
                      <div className="w-full md:w-1/6">
                        <label className="block text-xs font-medium text-gray-700 mb-1">{copy.stockQty}</label>
                        <input required type="number" min="0" value={variant.stock || 0} onChange={(e) => updateVariant(i, 'stock', e.target.value)} className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black" />
                      </div>
                      <div className="w-full md:w-1/6">
                        <label className="block text-xs font-medium text-gray-700 mb-1">{`${({ ar: 'سعر خاص', en: 'Own price', tr: 'Özel fiyat' })[language]} (${currencySymbol})`}</label>
                        <input type="number" value={variant.salePrice || ''} onChange={(e) => updateVariant(i, 'salePrice', e.target.value)} className="w-full border border-gray-300 p-2 text-sm focus:outline-none focus:border-black" />
                      </div>
                      <button type="button" onClick={() => removeVariant(i)} className="text-red-500 hover:text-red-700 font-medium text-sm px-2">
                        {copy.remove}
                      </button>
                   </div>
                 ))}
               </div>
            )}
          </div>
        )}

        {/* --- IMAGES TAB --- */}
        {activeTab === 'images' && (
          <div className="bg-white p-6 md:p-8 rounded shadow-sm border border-gray-100 animate-fadeIn">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-lg font-medium text-black">{copy.mediaGallery}</h2>
            </div>
            
            <input type="file" multiple onChange={handleFileChange} accept=".jpg,.jpeg,.png,.webp,.gif,.jfif,.avif,image/jpeg,image/png,image/webp,image/gif,image/avif" className="w-full border border-dashed border-gray-300 p-8 text-center cursor-pointer mb-6 text-sm text-gray-600 bg-gray-50 hover:bg-gray-100 transition-colors" />
            
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
               {existingImages.map((imgObj, i) => (
                 <div key={`exist-${i}`}>
                 <div className="group relative aspect-square rounded-2xl border border-gray-200 bg-white p-3 shadow-sm">
                   <img
                     loading="lazy"
                     src={resolveAssetUrl(imgObj, getProductFallbackImage({
                       name: { en: formData.nameEn, ar: formData.nameAr, tr: formData.nameTr },
                       category: categories.find((cat) => cat._id === formData.category),
                     }))}
                     alt="existing"
                     className="h-full w-full object-contain"
                     onError={(event) => {
                       event.currentTarget.src = getProductFallbackImage({
                         name: { en: formData.nameEn, ar: formData.nameAr, tr: formData.nameTr },
                         category: categories.find((cat) => cat._id === formData.category),
                       });
                     }}
                   />
                   <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100">
                     <button type="button" onClick={() => removeExistingImage(i)} className="bg-red-500 text-white p-2 rounded-full text-xs hover:bg-red-600">Delete</button>
                   </div>
                 </div>
                 <ImageColorSelect language={language} colors={imageColorOptions} value={imgObj.color} onChange={(color) => setExistingImageColor(i, color)} />
                 </div>
               ))}
               
               {images.map((file, i) => (
                 <div key={`new-${i}`}>
                 <div className="group relative aspect-square rounded-2xl border border-blue-200 bg-white p-3 shadow-sm">
                   <img loading="lazy" src={URL.createObjectURL(file)} alt="new preview" className="h-full w-full object-contain opacity-90" />
                   <div className="absolute bottom-1 left-1 bg-blue-500 text-white text-[10px] px-2 py-0.5 rounded shadow">{copy.newLabel}</div>
                   <button type="button" onClick={() => removeNewImage(i)} className="absolute top-1 right-1 bg-white text-red-500 p-1 rounded-full text-xs shadow hover:bg-red-50">&times;</button>
                 </div>
                 <ImageColorSelect language={language} colors={imageColorOptions} value={newImageColors[i]} onChange={(color) => setNewImageColors((list) => { const next = [...list]; next[i] = color; return next; })} />
                 </div>
               ))}
            </div>
            
            {existingImages.length === 0 && images.length === 0 && (
               <p className="text-sm text-center text-gray-500 py-6">{copy.noImages}</p>
            )}
          </div>
        )}

        {/* --- SEO TAB --- */}
        {activeTab === 'seo' && (
          <div className="space-y-6 bg-white p-6 rounded shadow-sm border border-gray-100 animate-fadeIn">
            <div className="mb-4">
               <h2 className="text-lg font-medium text-black">{copy.seoTitle}</h2>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{copy.metaTitle}</label>
              <input type="text" name="metaTitle" value={formData.metaTitle} onChange={handleChange} placeholder="50-60 characters" className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{copy.metaDescription}</label>
              <textarea rows="3" name="metaDescription" value={formData.metaDescription} onChange={handleChange} placeholder="150-160 characters" className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black"></textarea>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">{copy.urlSlug}</label>
              <input type="text" name="slug" value={formData.slug} readOnly placeholder={copy.autoSlug} className="w-full border border-gray-300 p-3 text-sm focus:outline-none focus:border-black font-mono bg-gray-50 text-gray-500" />
            </div>
          </div>
        )}

      </form>
    </div>
  );
};

export default EditProduct;





