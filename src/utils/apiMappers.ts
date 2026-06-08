import { Category, Order, OrderItem, Product, Review, Transaction } from '../types';

const safeArray = <T>(value: unknown, fallback: T[] = []): T[] =>
  Array.isArray(value) ? (value as T[]) : fallback;

const extractList = <T>(value: any, keys: string[] = []): T[] => {
  if (Array.isArray(value)) return value as T[];
  for (const key of keys) {
    if (Array.isArray(value?.[key])) return value[key] as T[];
  }
  return [];
};

const toNumber = (value: unknown, fallback = 0) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

const toString = (value: unknown, fallback = '') => {
  if (typeof value === 'string') return value;
  if (value == null) return fallback;
  return String(value);
};

const rawApiBaseUrl = toString(import.meta.env.VITE_API_BASE_URL || '');
const apiAssetBase = rawApiBaseUrl.replace(/\/api\/v1\/?$/, '');

const normalizeAssetUrl = (value: unknown) => {
  const raw = toString(value).trim();
  if (!raw) return '';

  if (/^(https?:)?\/\//i.test(raw) || raw.startsWith('data:') || raw.startsWith('blob:')) {
    return raw;
  }

  const normalizedPath = raw.startsWith('/') ? raw : `/${raw}`;
  if (!apiAssetBase) return normalizedPath;

  return `${apiAssetBase.replace(/\/$/, '')}${normalizedPath}`;
};

const formatDate = (value?: string) => {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString();
};

const mapOrderStatus = (raw?: string): Order['status'] => {
  const value = (raw || '').toLowerCase();
  if (['pending', 'placed', 'awaiting'].includes(value)) return 'pending';
  if (['preparing', 'accepted', 'processing'].includes(value)) return 'preparing';
  if (['ready', 'ready_for_pickup', 'ready-for-pickup'].includes(value)) return 'ready';
  if (['picked_up', 'picked-up'].includes(value)) return 'picked_up';
  if (['completed', 'delivered'].includes(value)) return 'completed';
  if (['cancelled', 'canceled'].includes(value)) return 'cancelled';
  return 'pending';
};

const mapPaymentStatus = (raw?: string): Order['paymentStatus'] => {
  const value = (raw || '').toLowerCase();
  if (['paid', 'success', 'succeeded'].includes(value)) return 'paid';
  if (['failed', 'declined', 'canceled', 'cancelled'].includes(value)) return 'failed';
  return 'pending';
};

const mapProductStatus = (raw?: string): Product['status'] => {
  const value = (raw || '').toLowerCase();
  if (['low-stock', 'low_stock', 'low'].includes(value)) return 'low-stock';
  if (['sold-out', 'sold_out', 'out', 'inactive'].includes(value)) return 'sold-out';
  return 'available';
};

export const mapOrder = (api: any, index = 0): Order => {
  const itemsRaw = safeArray<any>(api?.items);
  const items: OrderItem[] = itemsRaw.map((item, i) => ({
    id: toString(item?._id || item?.id || `${toString(api?.orderId || api?._id)}-${i}`),
    productId: toString(item?.productId || item?.foodId || item?._id || `${i}`),
    name: toString(item?.name || item?.foodName || item?.title || ''),
    price: toNumber(item?.price || item?.unitPrice || item?.amount || 0),
    quantity: toNumber(item?.quantity || 1),
    image: normalizeAssetUrl(item?.image || item?.photo || ''),
  }));

  const total = toNumber(
    api?.total ||
    api?.totalAmount ||
    api?.totalPrice ||
    api?.amount ||
    api?.subtotal ||
    0
  );
  const subtotal = toNumber(api?.subtotal || api?.subTotal || total);
  const tax = toNumber(api?.tax || api?.vat || 0);
  const platformFee = toNumber(api?.platformFee || api?.fee || 0);

  return {
    id: toString(api?.orderId || api?.id || api?._id || `ORD-${index + 1}`),
    customerName: toString(
      api?.customerName ||
      api?.customer?.fullName ||
      api?.customer?.name ||
      api?.customerId?.fullName ||
      api?.customerId?.name ||
      api?.providerId?.fullName ||
      ''
    ),
    customerAvatar: normalizeAssetUrl(
      api?.customerAvatar ||
      api?.customer?.profilePicture ||
      api?.customer?.profilePic ||
      api?.customer?.avatar ||
      api?.customerId?.profilePicture ||
      api?.customerId?.profilePic ||
      api?.customerId?.avatar ||
      api?.profilePic ||
      ''
    ),
    customerPhone: toString(api?.customerPhone || api?.customer?.phone || api?.phoneNumber || api?.customerId?.phone || ''),
    customerEmail: toString(api?.customerEmail || api?.customer?.email || api?.customerId?.email || ''),
    date: toString(api?.date || formatDate(api?.createdAt || api?.updatedAt)),
    status: mapOrderStatus(api?.status),
    items,
    subtotal,
    tax,
    platformFee,
    total,
    pickupTime: toString(api?.pickupTime || api?.pickupTimeStart || api?.pickupWindow || ''),
    paymentStatus: mapPaymentStatus(api?.paymentStatus || api?.payment?.status),
    logisticsType: toString(api?.logisticsType || api?.deliveryType || api?.shippingMethod || ''),
    paymentMethod: toString(api?.paymentMethod || api?.payment?.method || ''),
  };
};

export const mapOrders = (apiData: any): Order[] => {
  const data = extractList<any>(apiData, ['orders', 'items', 'results', 'data']);
  return data.map((item, idx) => mapOrder(item, idx));
};

export const mapProduct = (api: any, index = 0): Product => {
  const totalSold = toNumber(api?.totalSold || api?.soldCount || api?.ordersCount || 0);
  const totalRevenue = toNumber(api?.totalRevenue || api?.revenue || 0);
  const fallbackPrice = totalSold > 0 ? totalRevenue / totalSold : 0;

  return {
    id: toString(api?.id || api?._id || api?.foodId || `PROD-${index + 1}`),
    name: toString(api?.name || api?.title || ''),
    description: toString(api?.description || api?.details || ''),
    price: toNumber(api?.price || api?.unitPrice || api?.finalPrice || fallbackPrice),
  originalPrice: toNumber(api?.originalPrice || api?.mrp || api?.basePrice || 0),
  image: toString(api?.image || api?.photo || ''),
  category: toString(api?.category || api?.categoryName || ''),
  categoryId: toString(api?.categoryId || api?.category?._id || api?.category || `${index}`),
  calories: toNumber(api?.calories || api?.nutrition?.calories || 0),
  rating: toNumber(api?.rating || api?.avgRating || 0),
  reviewsCount: toNumber(api?.reviewsCount || api?.reviewCount || 0),
  status: mapProductStatus(api?.status),
  quantity: toNumber(api?.quantity || api?.stock || 0),
  pickupTimeStart: toString(api?.pickupTimeStart || api?.pickupStart || ''),
  pickupTimeEnd: toString(api?.pickupTimeEnd || api?.pickupEnd || ''),
  soldCount: totalSold,
  isAvailable: api?.isAvailable ?? api?.isActive ?? true,
  };
};

export const mapProducts = (apiData: any): Product[] => {
  const data = extractList<any>(apiData, ['foods', 'products', 'items', 'results', 'data']);
  return data.map((item, idx) => mapProduct(item, idx));
};

export const mapCategory = (api: any, index = 0): Category => ({
  id: toString(api?.id || api?._id || `CAT-${index + 1}`),
  name: toString(api?.categoryName || api?.name || api?.title || ''),
  image: toString(api?.image || api?.photo || ''),
  description: toString(api?.description || api?.details || ''),
  itemCount: toNumber(api?.itemCount || api?.itemsCount || api?.foodCount || 0),
  isActive: api?.categoryStatus ?? api?.isActive ?? api?.status !== 'inactive',
});

export const mapCategories = (apiData: any): Category[] => {
  const data = extractList<any>(apiData, ['categories', 'items', 'results', 'data']);
  return data.map((item, idx) => mapCategory(item, idx));
};

export const mapReview = (api: any, index = 0): Review => ({
  id: toString(api?.id || api?._id || `REV-${index + 1}`),
  customerName: toString(api?.customerName || api?.customer?.fullName || api?.customer?.name || ''),
  customerAvatar: toString(api?.customerAvatar || api?.customer?.profilePicture || ''),
  rating: toNumber(api?.rating || api?.stars || 0),
  date: toString(api?.date || formatDate(api?.createdAt)),
  comment: toString(api?.comment || api?.message || api?.review || ''),
  productName: toString(api?.productName || api?.foodName || api?.itemName || ''),
  productImage: toString(api?.productImage || api?.foodImage || ''),
  reply: toString(api?.reply?.comment || api?.reply || api?.response || ''),
});

export const mapReviews = (apiData: any): Review[] => {
  const data = extractList<any>(apiData, ['reviews', 'items', 'results', 'data']);
  return data.map((item, idx) => mapReview(item, idx));
};

export const mapTransaction = (api: any, index = 0): Transaction => ({
  id: toString(api?.id || api?._id || api?.transactionId || `TRX-${index + 1}`),
  date: toString(api?.date || formatDate(api?.createdAt)),
  orderId: toString(api?.orderId || api?.order?.id || api?.orderCode || ''),
  customerName: toString(api?.customerName || api?.customer?.name || ''),
  amount: toNumber(api?.amount || api?.grossAmount || api?.total || 0),
  fee: toNumber(api?.fee || api?.platformFee || 0),
  net: toNumber(api?.net || api?.netAmount || (toNumber(api?.amount || 0) - toNumber(api?.fee || 0))),
  status: (api?.status || 'pending') as Transaction['status'],
});

export const mapTransactions = (apiData: any): Transaction[] => {
  const data = extractList<any>(apiData, ['payments', 'transactions', 'items', 'results', 'data']);
  return data.map((item, idx) => mapTransaction(item, idx));
};

const toNumberFromUnknown = (value: unknown) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    if (trimmed.endsWith('%')) {
      const parsed = Number.parseFloat(trimmed.slice(0, -1));
      return Number.isFinite(parsed) ? parsed : 0;
    }
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

export const objectToSeries = (data: Record<string, number> | undefined, keyName = 'name', valueName = 'value') => {
  if (!data) return [];
  return Object.entries(data).map(([key, value]) => ({
    [keyName]: key,
    [valueName]: toNumberFromUnknown(value),
  }));
};

