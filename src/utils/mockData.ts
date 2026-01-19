import { Product, Order, Review, Conversation, Category } from '../types';

export const mockCategories: Category[] = [
  {
    id: '1',
    name: 'Pizza',
    image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60',
    description: 'Authentic Italian pizzas with fresh toppings.',
    itemCount: 12,
    isActive: true
  },
  {
    id: '2',
    name: 'Seafood',
    image: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?w=500&auto=format&fit=crop&q=60',
    description: 'Fresh catch from the ocean.',
    itemCount: 8,
    isActive: true
  },
  {
    id: '3',
    name: 'Chicken',
    image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=500&auto=format&fit=crop&q=60',
    description: 'Grilled and fried chicken delights.',
    itemCount: 15,
    isActive: true
  },
  {
    id: '4',
    name: 'Salad',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=60',
    description: 'Healthy and fresh seasonal salads.',
    itemCount: 10,
    isActive: true
  },
  {
    id: '5',
    name: 'Dessert',
    image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476d?w=500&auto=format&fit=crop&q=60',
    description: 'Sweet treats and decadent desserts.',
    itemCount: 5,
    isActive: true
  },
  {
    id: '6',
    name: 'Burger',
    image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60',
    description: 'Classic and gourmet burgers.',
    itemCount: 8,
    isActive: true
  }
];

export const mockProducts: Product[] = [{
  id: '1',
  name: 'Smokey Supreme Pizza',
  description: 'A delightful dish with perfectly cooked crust and rich, savory tomato sauce.',
  price: 5.99,
  originalPrice: 12.0,
  image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=60',
  category: 'Pizza',
  categoryId: '1',
  calories: 850,
  rating: 4.5,
  reviewsCount: 350,
  status: 'available',
  quantity: 12,
  pickupTimeStart: '18:00',
  pickupTimeEnd: '20:00',
  soldCount: 1240,
  isAvailable: true
}, {
  id: '2',
  name: 'Grilled Salmon',
  description: 'Fresh and succulent salmon, expertly cooked and lightly seasoned.',
  price: 5.99,
  originalPrice: 22.0,
  image: 'https://images.unsplash.com/photo-1467003909585-2f8a7270028d?w=500&auto=format&fit=crop&q=60',
  category: 'Seafood',
  categoryId: '2',
  calories: 450,
  rating: 4.7,
  reviewsCount: 218,
  status: 'available',
  quantity: 8,
  pickupTimeStart: '17:00',
  pickupTimeEnd: '19:00',
  soldCount: 850,
  isAvailable: true
}, {
  id: '3',
  name: 'Grilled Chicken Delight',
  description: 'Tender chicken breast grilled to perfection with herbs.',
  price: 5.99,
  originalPrice: 18.0,
  image: 'https://images.unsplash.com/photo-1532550907401-a500c9a57435?w=500&auto=format&fit=crop&q=60',
  category: 'Chicken',
  categoryId: '3',
  calories: 520,
  rating: 4.8,
  reviewsCount: 420,
  status: 'low-stock',
  quantity: 3,
  pickupTimeStart: '12:00',
  pickupTimeEnd: '14:00',
  soldCount: 1500,
  isAvailable: true
}, {
  id: '4',
  name: 'Fiery Shrimp Salad',
  description: 'Spicy shrimp on a bed of fresh greens and vegetables.',
  price: 5.99,
  originalPrice: 14.0,
  image: 'https://images.unsplash.com/photo-1551248429-40975aa4de74?w=500&auto=format&fit=crop&q=60',
  category: 'Salad',
  categoryId: '4',
  calories: 320,
  rating: 4.4,
  reviewsCount: 180,
  status: 'available',
  quantity: 15,
  pickupTimeStart: '11:00',
  pickupTimeEnd: '13:00',
  soldCount: 620,
  isAvailable: true
}, {
  id: '5',
  name: 'Chocolate Lava Cake',
  description: 'Decadent chocolate cake with a molten center.',
  price: 5.99,
  originalPrice: 8.0,
  image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476d?w=500&auto=format&fit=crop&q=60',
  category: 'Dessert',
  categoryId: '5',
  calories: 450,
  rating: 4.9,
  reviewsCount: 560,
  status: 'available',
  quantity: 10,
  pickupTimeStart: '14:00',
  pickupTimeEnd: '21:00',
  soldCount: 2100,
  isAvailable: true
}, {
  id: '6',
  name: 'Classic Cheeseburger',
  description: 'Juicy beef patty with cheddar cheese, lettuce, and tomato.',
  price: 5.99,
  originalPrice: 10.0,
  image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60',
  category: 'Burger',
  categoryId: '6',
  calories: 780,
  rating: 4.6,
  reviewsCount: 890,
  status: 'available',
  quantity: 20,
  pickupTimeStart: '11:00',
  pickupTimeEnd: '20:00',
  soldCount: 3500,
  isAvailable: true
}];
export const mockOrders: Order[] = [{
  id: 'ORD-3523',
  customerName: 'Alice Johnson',
  customerAvatar: 'https://i.pravatar.cc/150?u=alice',
  customerPhone: '+1 (555) 123-4567',
  customerEmail: 'alice@example.com',
  date: 'Oct 20, 2023, 02:47 PM',
  status: 'completed',
  items: [{
    id: '1',
    productId: '1',
    name: 'Smokey Supreme Pizza',
    price: 5.99,
    quantity: 1,
    image: mockProducts[0].image
  }, {
    id: '2',
    productId: '4',
    name: 'Fiery Shrimp Salad',
    price: 5.99,
    quantity: 1,
    image: mockProducts[3].image
  }],
  subtotal: 11.98,
  tax: 1.2,
  platformFee: 0.5,
  total: 13.68,
  pickupTime: 'Today, 6:00 PM',
  paymentStatus: 'paid'
}, {
  id: 'ORD-3524',
  customerName: 'Bob Smith',
  customerAvatar: 'https://i.pravatar.cc/150?u=bob',
  customerPhone: '+1 (555) 987-6543',
  customerEmail: 'bob@example.com',
  date: 'Oct 20, 2023, 12:47 AM',
  status: 'cancelled',
  items: [{
    id: '3',
    productId: '2',
    name: 'Grilled Salmon',
    price: 5.99,
    quantity: 2,
    image: mockProducts[1].image
  }, {
    id: '4',
    productId: '5',
    name: 'Chocolate Lava Cake',
    price: 5.99,
    quantity: 1,
    image: mockProducts[4].image
  }],
  subtotal: 17.97,
  tax: 1.5,
  platformFee: 0.5,
  total: 19.97,
  pickupTime: 'Today, 5:30 PM',
  paymentStatus: 'failed'
}, {
  id: 'ORD-3526',
  customerName: 'Eve Taylor',
  customerAvatar: 'https://i.pravatar.cc/150?u=eve',
  customerPhone: '+1 (555) 789-0123',
  customerEmail: 'eve@example.com',
  date: 'Oct 21, 2023, 10:30 AM',
  status: 'preparing',
  items: [{
    id: '7',
    productId: '1',
    name: 'Smokey Supreme Pizza',
    price: 5.99,
    quantity: 1,
    image: mockProducts[0].image
  }],
  subtotal: 5.99,
  tax: 0.6,
  platformFee: 0.5,
  total: 7.09,
  pickupTime: 'Today, 12:00 PM',
  paymentStatus: 'paid'
}, {
  id: 'ORD-3525',
  customerName: 'Dana White',
  customerAvatar: 'https://i.pravatar.cc/150?u=dana',
  customerPhone: '+1 (555) 456-7890',
  customerEmail: 'dana@example.com',
  date: 'Oct 21, 2023, 03:47 PM',
  status: 'pending',
  items: [{
    id: '5',
    productId: '3',
    name: 'Grilled Chicken Delight',
    price: 5.99,
    quantity: 3,
    image: mockProducts[2].image
  }, {
    id: '6',
    productId: '6',
    name: 'Classic Cheeseburger',
    price: 5.99,
    quantity: 1,
    image: mockProducts[5].image
  }],
  subtotal: 23.96,
  tax: 2.0,
  platformFee: 0.5,
  total: 26.46,
  pickupTime: 'Tomorrow, 12:00 PM',
  paymentStatus: 'paid'
}];
export const mockReviews: Review[] = [{
  id: '1',
  customerName: 'Alice Johnson',
  customerAvatar: 'https://i.pravatar.cc/150?u=alice',
  rating: 5,
  date: 'Oct 20, 2023',
  comment: 'A delightful dish with perfectly cooked penne pasta and a rich, savory tomato sauce. The flavors are well-balanced. Would happily order this again!',
  productName: 'Classic Italian Penne',
  productImage: mockProducts[0].image
}, {
  id: '2',
  customerName: 'Bob Smith',
  customerAvatar: 'https://i.pravatar.cc/150?u=bob',
  rating: 4,
  date: 'Sep 21, 2023',
  comment: 'Fresh and succulent salmon, expertly cooked and lightly seasoned. The subtle flavors perfectly complement the fish richness, a truly delicious experience.',
  productName: 'Grilled Salmon',
  productImage: mockProducts[1].image,
  reply: 'Thank you for your feedback Bob! Glad you enjoyed the salmon.'
}, {
  id: '3',
  customerName: 'Charlie Brown',
  customerAvatar: 'https://i.pravatar.cc/150?u=charlie',
  rating: 5,
  date: 'Sep 12, 2023',
  comment: 'A fresh take on a classic, with crisp greens, tasty dressing, and a balanced flavor that satisfies.',
  productName: 'Fluffy Scrambled Egg',
  productImage: mockProducts[3].image
}];
export const mockConversations: Conversation[] = [{
  id: '1',
  customerName: 'Alice Johnson',
  customerAvatar: 'https://i.pravatar.cc/150?u=alice',
  lastMessage: 'Is the pickup time flexible?',
  timestamp: '10:30 AM',
  unreadCount: 2,
  isOnline: true,
  messages: [{
    id: '1',
    senderId: 'customer',
    receiverId: 'owner',
    text: 'Hi, I just placed an order.',
    timestamp: '10:28 AM',
    isRead: true,
    isOwner: false
  }, {
    id: '2',
    senderId: 'customer',
    receiverId: 'owner',
    text: 'Is the pickup time flexible?',
    timestamp: '10:30 AM',
    isRead: false,
    isOwner: false
  }]
}, {
  id: '2',
  customerName: 'Bob Smith',
  customerAvatar: 'https://i.pravatar.cc/150?u=bob',
  lastMessage: 'Thank you!',
  timestamp: 'Yesterday',
  unreadCount: 0,
  isOnline: false,
  messages: [{
    id: '1',
    senderId: 'owner',
    receiverId: 'customer',
    text: 'Your order is ready for pickup.',
    timestamp: 'Yesterday 5:00 PM',
    isRead: true,
    isOwner: true
  }, {
    id: '2',
    senderId: 'customer',
    receiverId: 'owner',
    text: 'Thank you!',
    timestamp: 'Yesterday 5:05 PM',
    isRead: true,
    isOwner: false
  }]
}];