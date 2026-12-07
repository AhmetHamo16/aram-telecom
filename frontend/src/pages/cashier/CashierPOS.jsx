import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { productService } from '../../services/productService';
import { orderService } from '../../services/orderService';
import { settingsService } from '../../services/settingsService';
import useCurrencyStore from '../../store/useCurrencyStore';
import useLangStore from '../../store/useLangStore';
import useAuthStore from '../../store/authStore';
import { resolveAssetUrl } from '../../utils/assets';
import { apiErrorMessage } from '../../utils/apiErrors';
import { isValidBarcode, normalizeBarcode } from '../../utils/barcode';
import api from '../../services/api';
import { effectivePrice } from '../../utils/pricing';
import { uiMap } from './posText';
import PosHeader from './pos/PosHeader';
import ProductPanel from './pos/ProductPanel';
import CartPanel from './pos/CartPanel';
import CustomerPaymentPanel from './pos/CustomerPaymentPanel';
import SaleSummary from './pos/SaleSummary';
import ShiftPanel from './pos/ShiftPanel';
import SalesActivity from './pos/SalesActivity';
import TargetCard from './pos/TargetCard';
import { receiptHtml } from './pos/receipt';


const resolveImageUrl = (value) => resolveAssetUrl(value, '/placeholder.svg');


const CashierPOS = () => {
  const { language } = useLangStore();
  const ui = uiMap[language] || uiMap.en;
  const formatPrice = useCurrencyStore((state) => state.formatPrice);
  const user = useAuthStore((state) => state.user);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [activeBrand, setActiveBrand] = useState('all');
  const [scannerCode, setScannerCode] = useState('');
  const [cart, setCart] = useState([]);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [cashPart, setCashPart] = useState('');
  const [cardPart, setCardPart] = useState('');
  const [discountAmount, setDiscountAmount] = useState('0');
  const [reason,setReason] = useState('');
  const [discountType,setDiscountType] = useState('fixed');
  const [chosenVariants,setChosenVariants] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [saleSuccessNotice, setSaleSuccessNotice] = useState('');
  const [currentShift, setCurrentShift] = useState(null);
  const [shiftLoading, setShiftLoading] = useState(false);
  const [resettingDemo, setResettingDemo] = useState(false);
  const [openingFloat, setOpeningFloat] = useState('0');
  const [shiftNotes, setShiftNotes] = useState('');
  const [actualCash, setActualCash] = useState('');
  const [actualCard, setActualCard] = useState('');
  const [summary, setSummary] = useState({ today: { totalSales: 0, invoices: 0, pieces: 0, estimatedProfit: 0 }, month: { totalSales: 0, bestDay: null }, topProducts: [], lowProducts: [], recentSales: [] });
  const [monthlySalesTarget, setMonthlySalesTarget] = useState(0);
  const [weeklySalesTarget, setWeeklySalesTarget] = useState(0);
  const receiptWindowRef = useRef(null);
  const searchInputRef = useRef(null);
  const scannerInputRef = useRef(null);

  const getLocalizedValue = useCallback((value) => {
    if (!value) return '';
    if (typeof value === 'string') return value;
    return value[language] || value.en || value.tr || value.ar || '';
  }, [language]);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const response = await productService.getProducts({ limit: 500, status: 'Active', pos: '1' });
      setProducts(response.products || response.data || []);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, ui.failLoad));
    } finally {
      setLoading(false);
    }
  }, [language, ui.failLoad]);

  const loadPosSummary = useCallback(async () => {
    try {
      const response = await orderService.getPosSummary();
      setSummary(response?.data || response || {});
    } catch (error) {
      console.error('Failed to load POS summary', error);
    }
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      const response = await settingsService.getSettings();
      setMonthlySalesTarget(Number(response?.data?.monthlySalesTarget || 0));
      setWeeklySalesTarget(Number(response?.data?.weeklySalesTarget || 0));
    } catch (error) {
      console.error('Failed to load cashier settings', error);
    }
  }, []);

  const loadCurrentShift = useCallback(async () => {
    setShiftLoading(true);
    try {
      const response = await orderService.getCurrentPosShift();
      const shift = response?.data || null;
      setCurrentShift(shift);
      if (shift) {
        setShiftNotes(shift.notes || '');
        setActualCash(String(Math.round(Number(shift.expectedCash || 0) * 100) / 100));
        setActualCard(String(Math.round(Number(shift.expectedCard || 0) * 100) / 100));
      } else {
        setActualCash('');
        setActualCard('');
      }
    } catch (error) {
      console.error('Failed to load current shift', error);
    } finally {
      setShiftLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    loadPosSummary();
    loadCurrentShift();
    loadSettings();
  }, [loadProducts, loadPosSummary, loadCurrentShift, loadSettings]);

  useEffect(() => {
    const timer = setTimeout(() => scannerInputRef.current?.focus(), 250);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const handleShortcuts = (event) => {
      if (!event.altKey) return;
      const key = event.key.toLowerCase();
      if (key === 'b') {
        event.preventDefault();
        scannerInputRef.current?.focus();
      }
      if (key === 's') {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleShortcuts);
    return () => window.removeEventListener('keydown', handleShortcuts);
  }, []);

  const categoryKey = (product) => String(product.category?._id || product.category || 'none');
  const allLabel = { ar: 'الكل', tr: 'Tümü', en: 'All' }[language] || 'All';
  const categoryTabs = useMemo(() => {
    const map = new Map();
    for (const product of products) {
      const id = categoryKey(product);
      const row = map.get(id) || { id, label: getLocalizedValue(product.category?.name) || '—', count: 0 };
      row.count += 1;
      map.set(id, row);
    }
    return [...map.values()].sort((a, b) => b.count - a.count);
  }, [products, getLocalizedValue]);

  const brandOf = (product) => String(product.specs?.brand || product.brand || '').trim();
  const brandTabs = useMemo(() => {
    const pool = activeCategory === 'all' ? products : products.filter((product) => categoryKey(product) === activeCategory);
    const map = new Map();
    for (const product of pool) {
      const brand = brandOf(product);
      if (brand) map.set(brand, (map.get(brand) || 0) + 1);
    }
    return [...map.entries()].sort((a, b) => b[1] - a[1]).map(([id, count]) => ({ id, label: id, count }));
  }, [products, activeCategory]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    const inCategory = products.filter((product) => (activeCategory === 'all' || categoryKey(product) === activeCategory) && (activeBrand === 'all' || brandOf(product) === activeBrand));
    if (!term) return inCategory;
    return inCategory.filter((product) => {
      const localizedName = getLocalizedValue(product.name).toLowerCase();
      const sku = String(product.sku || '').toLowerCase();
      const barcode = String(product.specs?.barcode || '').toLowerCase();
      return localizedName.includes(term) || sku.includes(term) || barcode.includes(term);
    });
  }, [products, search, activeCategory, activeBrand, getLocalizedValue]);

  const totals = useMemo(() => {
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const pieces = cart.reduce((sum, item) => sum + item.quantity, 0);
    const discountValue = (Number(discountAmount) || 0) * (discountType === 'percentage' ? subtotal / 100 : 1);
    const appliedDiscount = Math.min(Math.max(discountValue, 0), subtotal);
    const total = Math.max(subtotal - appliedDiscount, 0);
    return { subtotal, pieces, appliedDiscount, total };
  }, [cart, discountAmount,discountType]);

  const monthSales = Number(summary.month?.totalSales || 0);
  const monthInvoices = Number(summary.month?.invoices || 0);
  const monthlyAverageTicket = monthInvoices > 0 ? monthSales / monthInvoices : 0;
  const weeklySales = Number((summary.month?.salesByDay || []).slice(-7).reduce((sum, item) => sum + Number(item.total || item.revenue || 0), 0));
  const mixedEnteredTotal = (Number(cashPart || 0) + Number(cardPart || 0));
  const mixedDifference = Number((totals.total - mixedEnteredTotal).toFixed(2));
  const saleDisabledReason = !currentShift
    ? ui.completeSaleDisabledShift
    : !cart.length
      ? ui.completeSaleDisabledItems
      : '';
  const saleButtonDisabled = submitting || !currentShift || !cart.length;

  const getStockTone = (stock) => {
    if (stock <= 0) return { label: ui.outOfStock, className: 'bg-red-50 text-red-700 border border-red-100' };
    if (stock <= 2) return { label: ui.fewLeft, className: 'bg-amber-50 text-amber-700 border border-amber-100' };
    return { label: ui.ready, className: 'bg-emerald-50 text-emerald-700 border border-emerald-100' };
  };

  const addToCart = useCallback((product, scannedVariantId) => {
    const variant = product.variants?.find(v=>v._id===(scannedVariantId || chosenVariants[product._id])) || product.variants?.find(v=>v.stock>0);
    const lineId=variant?product._id+':'+variant._id:product._id;
    const availableStock=Number(variant?.stock ?? product.stock ?? 0);
    if (availableStock <= 0) {
      toast.error(ui.outOfStock);
      return;
    }
    setCart((current) => {
      const existing = current.find((item) => item._id === lineId);
      if (existing) {
        if (existing.quantity >= availableStock) {
          toast.error(ui.fewLeft);
          return current;
        }
        return current.map((item) => item._id === lineId ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [{ _id: lineId, product:product._id, variant:variant?._id, name: getLocalizedValue(product.name)+(variant?' · '+[variant.color, variant.size!=='Standard'?variant.size:''].filter(Boolean).join(' '):''), image: resolveImageUrl(product.images?.[0]), price: effectivePrice(product, variant), stock: availableStock, sku: product.sku || '', quantity: 1 }, ...current];
    });
  }, [chosenVariants,getLocalizedValue, ui.fewLeft, ui.outOfStock]);

  // Finds a scanned code in the loaded products first, then asks the server (covers the whole catalog).
  const findByCode = useCallback(async (rawCode) => {
    const code = normalizeBarcode(rawCode);
    if (!code) return null;
    const same = (value) => normalizeBarcode(value) === code;
    for (const product of products) {
      const variant = product.variants?.find((v) => same(v.barcode) || same(v.sku));
      if (variant) return { product, variantId: variant._id };
      if (same(product.specs?.barcode) || same(product.sku)) return { product, variantId: null };
    }
    if (!isValidBarcode(code)) return null;
    try {
      const { data } = await api.get(`/products/barcode/${encodeURIComponent(code)}`);
      return data?.data?.product ? data.data : null;
    } catch {
      return null;
    }
  }, [products]);

  const addScanned = useCallback(async (rawCode, { quiet = false } = {}) => {
    const match = await findByCode(rawCode);
    if (!match) {
      if (!quiet) toast.error(ui.barcodeNotFound);
      return false;
    }
    addToCart(match.product, match.variantId);
    toast.success(ui.barcodeMatched);
    return true;
  }, [findByCode, addToCart, ui.barcodeNotFound, ui.barcodeMatched]);

  const handleSearchKeyDown = async (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    if (await addScanned(search, { quiet: true })) setSearch('');
  };

  const handleScannerKeyDown = async (event) => {
    if (event.key !== 'Enter') return;
    event.preventDefault();
    const code = scannerCode;
    setScannerCode('');
    await addScanned(code);
  };

  const updateQuantity = useCallback((productId, nextQuantity) => {
    setCart((current) => current.flatMap((item) => {
      if (item._id !== productId) return [item];
      if (nextQuantity <= 0) return [];
      const clamped = Math.min(nextQuantity, Number(item.stock || nextQuantity));
      return [{ ...item, quantity: clamped }];
    }));
  }, []);

  const clearSale = () => {
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setNotes('');
    setPaymentMethod('cash');
    setCashPart('');
    setCardPart('');
    setDiscountAmount('0');
    setReason('');
  };

  const formatSaleSuccessMessage = useCallback((order) => {
    if (!order) return '';
    const invoiceNumber = order.invoiceNumber || String(order._id || '').slice(-8) || '—';
    const totalAmount = Number(order.total || 0);
    return ui.saleSuccess.replace('{invoice}', invoiceNumber).replace('{total}', formatPrice(totalAmount));
  }, [formatPrice, ui]);

  const printReceipt = useCallback((order) => {
    if (!order) return;
    const win = receiptWindowRef.current && !receiptWindowRef.current.closed ? receiptWindowRef.current : window.open('', '_blank', 'width=420,height=760');
    if (!win) return;
    receiptWindowRef.current = win;
    win.document.write(receiptHtml(order, { ui, formatPrice, customerName }));
    win.document.close();
    win.focus();
    win.print();
  }, [customerName, formatPrice, ui]);

  const paymentBadge = (method) => {
    if (method === 'cash') return { label: ui.paymentBadgeCash, className: 'bg-emerald-50 text-emerald-700 border border-emerald-100' };
    if (method === 'card') return { label: ui.paymentBadgeCard, className: 'bg-blue-50 text-blue-700 border border-blue-100' };
    return { label: ui.paymentBadgeMixed, className: 'bg-amber-50 text-amber-700 border border-amber-100' };
  };

  const completeSale = async (shouldPrint = false) => {
    if (!currentShift) {
      toast.error(ui.shiftRequired);
      return;
    }
    if (!cart.length) {
      toast.error(ui.missingItems);
      return;
    }
    if (paymentMethod === 'mixed' && Math.abs(mixedDifference) > 0.01) {
      toast.error(ui.mixedMustMatch);
      return;
    }
    if (Number(discountAmount) > 0 && !reason.trim()) {
      toast.error(apiErrorMessage({ response: { data: { code: 'DISCOUNT_REASON_REQUIRED' } } }, language, ''));
      return;
    }
    setSubmitting(true);
    try {
      const response = await orderService.createPosOrder({
        items: cart.map((item) => ({ product: item.product || item._id, variant:item.variant, quantity: item.quantity })),
        customer: {
          fullName: customerName,
          phone: customerPhone
        },
        notes,
        payment: {
          method: paymentMethod,
          cashAmount: paymentMethod === 'mixed' ? Number(cashPart || 0) : undefined,
          cardAmount: paymentMethod === 'mixed' ? Number(cardPart || 0) : undefined
        },
        discount: Number(discountAmount)>0 ? {type:discountType,value:Number(discountAmount),reason} : undefined
      });
      const createdOrder = response?.data || response;
      setLastOrder(createdOrder);
      setSaleSuccessNotice(formatSaleSuccessMessage(createdOrder));
      clearSale();
      await Promise.all([loadProducts(), loadPosSummary()]);
      await loadCurrentShift();
      if (shouldPrint) {
        printReceipt(createdOrder);
      }
      toast.success(ui.saleCompleted);
    } catch (error) {
      setSaleSuccessNotice('');
      toast.error(apiErrorMessage(error, language, ui.failSale));
    } finally {
      setSubmitting(false);
    }
  };

    const openShift = async () => {
      try {
        setShiftLoading(true);
        const response = await orderService.openPosShift({
          openingFloat: Number(openingFloat || 0),
          notes: shiftNotes
        });
        setCurrentShift(response?.data || null);
        toast.success(response?.reused ? ui.shiftOpenState : ui.shiftOpened);
        await loadCurrentShift();
      } catch (error) {
        toast.error(apiErrorMessage(error, language, ui.failOpenShift));
      } finally {
        setShiftLoading(false);
    }
  };

  const closeShift = async () => {
    try {
      setShiftLoading(true);
      await orderService.closePosShift({
        actualCash: Number(actualCash || 0),
        actualCard: Number(actualCard || 0),
        notes: shiftNotes
      });
      toast.success(ui.shiftClosed);
      setCurrentShift(null);
      setOpeningFloat('0');
      setShiftNotes('');
      setActualCash('');
      setActualCard('');
      await Promise.all([loadCurrentShift(), loadPosSummary()]);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, ui.failCloseShift));
    } finally {
      setShiftLoading(false);
    }
  };

  const voidSale = async (saleId) => {
    const reason = window.prompt(ui.voidReason, '');
    if (reason === null) return;
    try {
      await orderService.voidPosOrder(saleId, reason);
      if (lastOrder?._id === saleId) {
        setLastOrder(null);
      }
      setSaleSuccessNotice('');
      await Promise.all([loadProducts(), loadPosSummary(), loadCurrentShift()]);
      toast.success(ui.saleVoided);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, ui.failVoid));
    }
  };

  const handleResetDemoData = async () => {
    if (!window.confirm(ui.resetDemoConfirm)) return;

    try {
      setResettingDemo(true);
      await orderService.resetDemoData();
      setCart([]);
      setCustomerName('');
      setCustomerPhone('');
      setNotes('');
      setDiscountAmount('0');
      setCashPart('');
      setCardPart('');
      setLastOrder(null);
      setSaleSuccessNotice('');
      setOpeningFloat('0');
      setShiftNotes('');
      setActualCash('');
      setActualCard('');
      await Promise.all([loadProducts(), loadPosSummary(), loadCurrentShift(), loadSettings()]);
      toast.success(ui.resetDemoSuccess);
    } catch (error) {
      toast.error(apiErrorMessage(error, language, ui.failReset));
    } finally {
      setResettingDemo(false);
    }
  };

  return (
    <div className="px-4 py-5 md:px-6 xl:px-8">
      <PosHeader
        ui={ui}
        formatPrice={formatPrice}
        summary={summary}
        currentShift={currentShift}
        resettingDemo={resettingDemo}
        handleResetDemoData={handleResetDemoData}
      />

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,1.6fr)_minmax(360px,1fr)]">
        <ProductPanel
          ui={ui}
          formatPrice={formatPrice}
          products={products}
          categoryTabs={categoryTabs}
          brandTabs={brandTabs}
          filteredProducts={filteredProducts}
          loading={loading}
          allLabel={allLabel}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          activeBrand={activeBrand}
          setActiveBrand={setActiveBrand}
          scannerInputRef={scannerInputRef}
          searchInputRef={searchInputRef}
          scannerCode={scannerCode}
          setScannerCode={setScannerCode}
          handleScannerKeyDown={handleScannerKeyDown}
          search={search}
          setSearch={setSearch}
          handleSearchKeyDown={handleSearchKeyDown}
          chosenVariants={chosenVariants}
          setChosenVariants={setChosenVariants}
          getStockTone={getStockTone}
          getLocalizedValue={getLocalizedValue}
          addToCart={addToCart}
        />

        <div className="space-y-5 xl:sticky xl:top-4 xl:h-[calc(100vh-11rem)] xl:overflow-y-auto xl:pe-1">
          <CartPanel
            ui={ui}
            formatPrice={formatPrice}
            cart={cart}
            clearSale={clearSale}
            updateQuantity={updateQuantity}
          />

          <CustomerPaymentPanel
            ui={ui}
            formatPrice={formatPrice}
            language={language}
            customerName={customerName}
            setCustomerName={setCustomerName}
            customerPhone={customerPhone}
            setCustomerPhone={setCustomerPhone}
            notes={notes}
            setNotes={setNotes}
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            cashPart={cashPart}
            setCashPart={setCashPart}
            cardPart={cardPart}
            setCardPart={setCardPart}
            totals={totals}
            mixedDifference={mixedDifference}
            discountType={discountType}
            setDiscountType={setDiscountType}
            discountAmount={discountAmount}
            setDiscountAmount={setDiscountAmount}
            reason={reason}
            setReason={setReason}
          />

          <SaleSummary
            ui={ui}
            formatPrice={formatPrice}
            saleSuccessNotice={saleSuccessNotice}
            totals={totals}
            completeSale={completeSale}
            saleButtonDisabled={saleButtonDisabled}
            submitting={submitting}
            saleDisabledReason={saleDisabledReason}
            currentShift={currentShift}
            openShift={openShift}
            shiftLoading={shiftLoading}
          />
        </div>
      </div>

      <div className="mt-8 space-y-6">
        <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {[{ label: ui.salesToday, value: formatPrice(summary.today?.totalSales || 0) }, { label: ui.invoicesToday, value: summary.today?.invoices || 0 }, { label: ui.salesMonth, value: formatPrice(summary.month?.totalSales || 0) }, { label: ui.estimatedProfit, value: formatPrice(summary.today?.estimatedProfit || 0) }].map((card) => (
            <div key={card.label} className="rounded-[1.5rem] border border-[#dbe3ee] bg-white p-5 shadow-sm"><p className="text-xs uppercase tracking-[0.25em] text-[#235397]">{card.label}</p><p className="mt-3 text-3xl font-semibold text-[#0f1f38]">{card.value}</p></div>
          ))}
        </section>

        <div className="grid gap-6 xl:grid-cols-2">
          <ShiftPanel
            ui={ui}
            formatPrice={formatPrice}
            user={user}
            currentShift={currentShift}
            actualCash={actualCash}
            setActualCash={setActualCash}
            actualCard={actualCard}
            setActualCard={setActualCard}
            shiftNotes={shiftNotes}
            setShiftNotes={setShiftNotes}
            openingFloat={openingFloat}
            setOpeningFloat={setOpeningFloat}
            openShift={openShift}
            closeShift={closeShift}
            shiftLoading={shiftLoading}
          />

          <SalesActivity
            ui={ui}
            formatPrice={formatPrice}
            summary={summary}
            paymentBadge={paymentBadge}
            lastOrder={lastOrder}
            printReceipt={printReceipt}
            voidSale={voidSale}
            getStockTone={getStockTone}
            getLocalizedValue={getLocalizedValue}
            monthSales={monthSales}
            monthInvoices={monthInvoices}
            monthlyAverageTicket={monthlyAverageTicket}
          />
        </div>

        <div className="grid gap-6 xl:grid-cols-2">
          <TargetCard ui={ui} formatPrice={formatPrice} label={ui.monthlyTarget} heading={ui.targetProgress} target={monthlySalesTarget} achieved={monthSales} tone="month" />
          <TargetCard ui={ui} formatPrice={formatPrice} label={ui.weeklyTarget} heading={ui.weeklyTarget} target={weeklySalesTarget} achieved={weeklySales} tone="week" />
        </div>
      </div>
    </div>
  );
};

export default CashierPOS;
