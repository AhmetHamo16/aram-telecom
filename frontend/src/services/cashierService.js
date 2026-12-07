import api from './api';

// Shop-counter endpoints. Products and categories created here are store-only.
export const cashierService = {
  createProduct: async (form) => (await api.post('/cashier/products', form)).data,
  updateProduct: async (id, form) => (await api.put(`/cashier/products/${id}`, form)).data,
  stockOut: async (id, payload) => (await api.post(`/cashier/products/${id}/stock-out`, payload)).data,
  getStockOuts: async (limit = 100) => (await api.get(`/cashier/stock-outs?limit=${limit}`)).data,
  createCategory: async (name) => (await api.post('/cashier/categories', { name })).data,
  getOrders: async (status = 'open') => (await api.get(`/cashier/orders?status=${status}`)).data,

  // Downloads a CSV export (opens in Excel) with the staff token attached.
  download: async (kind, params = {}) => {
    const response = await api.get(`/cashier/export/${kind}`, { params, responseType: 'blob' });
    const name = /filename="?([^"]+)"?/.exec(response.headers['content-disposition'] || '')?.[1] || `aram-${kind}.csv`;
    const url = URL.createObjectURL(response.data);
    const link = Object.assign(document.createElement('a'), { href: url, download: name });
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  },
};

export const STOCK_OUT_REASONS = ['damaged', 'supplier_return', 'shop_use', 'lost', 'gift', 'other'];

export const tl = (value) => new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(Number(value || 0));
