import { useState, useMemo } from 'react';
import {
  TrendingUp, ShoppingBag, DollarSign, Star,
  Eye
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Dropdown } from '../components/ui/Dropdown';
import { mockOrders, mockProducts } from '../utils/mockData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useNavigate } from 'react-router-dom';

const salesDataMap: Record<string, any[]> = {
  daily: [
    { name: '00:00', sales: 120 }, { name: '04:00', sales: 80 }, { name: '08:00', sales: 450 },
    { name: '12:00', sales: 890 }, { name: '16:00', sales: 720 }, { name: '20:00', sales: 950 }
  ],
  weekly: [
    { name: 'Mon', sales: 4000 }, { name: 'Tue', sales: 3000 }, { name: 'Wed', sales: 2000 },
    { name: 'Thu', sales: 2780 }, { name: 'Fri', sales: 1890 }, { name: 'Sat', sales: 2390 }, { name: 'Sun', sales: 3490 }
  ],
  monthly: [
    { name: 'Week 1', sales: 12000 }, { name: 'Week 2', sales: 15000 }, { name: 'Week 3', sales: 11000 }, { name: 'Week 4', sales: 18000 }
  ],
  yearly: [
    { name: 'Jan', sales: 45000 }, { name: 'Feb', sales: 52000 }, { name: 'Mar', sales: 48000 },
    { name: 'Apr', sales: 61000 }, { name: 'May', sales: 55000 }, { name: 'Jun', sales: 67000 }
  ]
};

const filterOptions = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
  { value: 'custom', label: 'Custom Range' },
];

export function Dashboard() {
  const navigate = useNavigate();
  const [revenueFilter, setRevenueFilter] = useState('weekly');

  const stats = useMemo(() => {
    const multipliers: Record<string, number> = { daily: 0.14, weekly: 1, monthly: 4.2, yearly: 52, custom: 1 };
    const m = multipliers[revenueFilter] || 1;

    return {
      revenue: (12426 * m).toLocaleString(),
      orders: Math.round(1245 * m).toLocaleString(),
      rescuedMeals: Math.round(156 * m).toLocaleString(),
      rating: '4.8'
    };
  }, [revenueFilter]);

  return (
    <div className="space-y-8 pb-12">
      {/* Header with Revenue Filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Dashboard Overview</h1>
          <p className="text-sm text-gray-500 font-medium italic">Monitor your restaurant performance in real-time</p>
        </div>

        <div className="flex items-center gap-3">
          <Dropdown
            options={filterOptions}
            value={revenueFilter}
            onChange={setRevenueFilter}
            className="w-48 shadow-sm"
          />
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="p-8 border-none shadow-xl shadow-gray-200/50 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-green-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-green-500 rounded-2xl text-white shadow-lg shadow-green-200">
                <DollarSign className="h-6 w-6" />
              </div>
              <Badge variant="success" className="font-black">+12%</Badge>
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Revenue</p>
            <h3 className="text-3xl font-black text-gray-900 mt-1">${stats.revenue}</h3>
          </div>
        </Card>

        <Card className="p-8 border-none shadow-xl shadow-gray-200/50 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-orange-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-primary rounded-2xl text-white shadow-lg shadow-primary/20">
                <ShoppingBag className="h-6 w-6" />
              </div>
              <Badge variant="success" className="font-black">+8%</Badge>
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Orders</p>
            <h3 className="text-3xl font-black text-gray-900 mt-1">{stats.orders}</h3>
          </div>
        </Card>

        <Card className="p-8 border-none shadow-xl shadow-gray-200/50 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-blue-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-blue-500 rounded-2xl text-white shadow-lg shadow-blue-200">
                <TrendingUp className="h-6 w-6" />
              </div>
              <Badge variant="success" className="font-black">+15%</Badge>
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Total Products</p>
            <h3 className="text-3xl font-black text-gray-900 mt-1">{stats.rescuedMeals}</h3>
          </div>
        </Card>

        <Card className="p-8 border-none shadow-xl shadow-gray-200/50 relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 w-24 h-24 bg-yellow-50 rounded-full opacity-50 group-hover:scale-150 transition-transform duration-700" />
          <div className="relative z-10">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-yellow-400 rounded-2xl text-white shadow-lg shadow-yellow-200">
                <Star className="h-6 w-6" />
              </div>
              <Badge variant="success" className="font-black">Top 1%</Badge>
            </div>
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Avg Rating</p>
            <h3 className="text-3xl font-black text-gray-900 mt-1">{stats.rating}</h3>
          </div>
        </Card>
      </div>

      {/* Analytics & Popular Items */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <Card className="p-8 lg:col-span-2 min-h-[450px] border-none shadow-xl shadow-gray-200/50 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-gray-900 tracking-tight">Revenue Analytics</h3>
          </div>
          <div className="flex-1 min-h-0">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesDataMap[revenueFilter === 'custom' ? 'weekly' : revenueFilter]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12, fontWeight: 700 }} dy={15} />
                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9CA3AF', fontSize: 12, fontWeight: 700 }} />
                <Tooltip
                  contentStyle={{ borderRadius: '24px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)', padding: '20px' }}
                  labelStyle={{ fontWeight: 900, color: '#111827', marginBottom: '8px' }}
                />
                <Line type="monotone" dataKey="sales" stroke="#FF6B35" strokeWidth={4} dot={{ r: 4, fill: '#FF6B35', strokeWidth: 3, stroke: '#fff' }} activeDot={{ r: 8, strokeWidth: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-8 border-none shadow-xl shadow-gray-200/50 flex flex-col h-full">
          <h3 className="text-xl font-black text-gray-900 tracking-tight mb-8">Popular Dishes</h3>
          <div className="flex-1 space-y-6">
            {mockProducts.slice(0, 6).map(product => (
              <div key={product.id} className="flex items-center gap-4 group cursor-pointer hover:bg-orange-50/50 p-3 -mx-3 rounded-2xl transition-all">
                <img src={product.image} alt={product.name} className="h-16 w-16 rounded-2xl object-cover shadow-sm group-hover:scale-105 transition-transform duration-500" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-black text-gray-900 truncate group-hover:text-primary transition-colors">{product.name}</h4>
                  <p className="text-xs text-gray-400 font-bold mt-1 uppercase tracking-tighter">{product.soldCount} orders this {revenueFilter}</p>
                </div>
                <div className="text-right">
                  <span className="text-sm font-black text-gray-900">${product.price}</span>
                  <div className="flex items-center text-[10px] text-green-600 font-black mt-1 uppercase">
                    <TrendingUp className="h-3 w-3 mr-0.5" />
                    +5.4%
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Recent Orders Section */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-2xl font-black text-gray-900 tracking-tight">Recent Orders</h3>
            <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">Live Transaction Stream</p>
          </div>
          <Button
            onClick={() => navigate('/orders')}
            className="rounded-2xl h-12 px-8 font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 bg-primary hover:bg-orange-600"
          >
            View All Orders
          </Button>
        </div>

        <Card className="overflow-hidden border-none shadow-2xl shadow-gray-200/50 rounded-[40px]">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Order ID</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer Protocol</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Logistics</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Payment</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {mockOrders.slice(0, 5).map(order => (
                  <tr key={order.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <p className="text-sm font-black text-gray-900">#{order.id}</p>
                      <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-tighter">{order.date}</p>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <img src={order.customerAvatar} alt="" className="h-10 w-10 rounded-2xl shadow-sm border border-orange-50" />
                        <div>
                          <p className="font-black text-gray-900 text-sm tracking-tight">{order.customerName}</p>
                          <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Verified User</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-xs font-bold text-gray-600 truncate max-w-[150px]">
                        {order.items.map(item => item.name).join(', ')}
                      </p>
                      <p className="text-[10px] text-primary font-black mt-1 uppercase">{order.items.length} Items</p>
                    </td>
                    <td className="px-8 py-6">
                      <p className="text-sm font-black text-gray-900">${order.total.toFixed(2)}</p>
                    </td>
                    <td className="px-8 py-6">
                      <Badge variant={
                        order.status === 'completed' ? 'success' :
                          order.status === 'cancelled' ? 'destructive' : 'warning'
                      } className="capitalize text-[10px] font-black px-3 py-1">
                        {order.status}
                      </Badge>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-10 w-10 rounded-2xl bg-gray-50 hover:bg-white shadow-sm text-gray-400 hover:text-primary border border-gray-100 hover:border-primary/20 transition-all opacity-100"
                        onClick={() => navigate(`/orders/${order.id}`)}
                      >
                        <Eye className="h-5 w-5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
}