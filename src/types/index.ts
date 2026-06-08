export interface User {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'staff';
  avatar?: string;
  restaurantName?: string;
}
export interface Category {
  id: string;
  name: string;
  image: string;
  description?: string;
  itemCount: number;
  isActive: boolean;
}
export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  categoryId: string;
  calories: number;
  rating: number;
  reviewsCount: number;
  status: 'available' | 'sold-out' | 'low-stock';
  quantity: number;
  pickupTimeStart: string;
  pickupTimeEnd: string;
  soldCount?: number;
  isAvailable: boolean;
}
export interface Order {
  id: string;
  customerName: string;
  customerAvatar?: string;
  customerPhone?: string;
  customerEmail?: string;
  date: string;
  status: 'pending' | 'preparing' | 'ready' | 'picked_up' | 'completed' | 'cancelled';
  items: OrderItem[];
  subtotal: number;
  tax: number;
  platformFee: number;
  total: number;
  pickupTime: string;
  paymentStatus: 'paid' | 'pending' | 'failed';
  logisticsType?: string;
  paymentMethod?: string;
}
export interface OrderItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}
export interface Review {
  id: string;
  customerName: string;
  customerAvatar?: string;
  rating: number;
  date: string;
  comment: string;
  productName: string;
  productImage: string;
  reply?: string;
}
export interface Message {
  id: string;
  senderId: string;
  receiverId: string;
  text: string;
  timestamp: string;
  isRead: boolean;
  isOwner: boolean;
}
export interface Conversation {
  id: string;
  customerName: string;
  customerAvatar: string;
  lastMessage: string;
  timestamp: string;
  unreadCount: number;
  isOnline: boolean;
  messages: Message[];
}
export interface Transaction {
  id: string;
  date: string;
  orderId: string;
  customerName: string;
  amount: number;
  fee: number;
  net: number;
  status: 'paid' | 'pending' | 'failed';
}
