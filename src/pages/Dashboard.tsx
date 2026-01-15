import React from 'react';
import { TrendingUp, ShoppingBag, DollarSign, Star, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { mockOrders, mockProducts } from '../utils/mockData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
const salesData = [{
  name: 'Mon',
  sales: 4000
}, {
  name: 'Tue',
  sales: 3000
}, {
  name: 'Wed',
  sales: 2000
}, {
  name: 'Thu',
  sales: 2780
}, {
  name: 'Fri',
  sales: 1890
}, {
  name: 'Sat',
  sales: 2390
}, {
  name: 'Sun',
  sales: 3490
}];
const reviewData = [{
  name: 'Positive',
  value: 85
}, {
  name: 'Negative',
  value: 15
}];
export function Dashboard() {
  return <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Revenue</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">$12,426</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg">
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="text-green-600 flex items-center font-medium">
              <ArrowUpRight className="h-4 w-4 mr-1" />
              12%
            </span>
            <span className="text-gray-500 ml-2">from last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Orders</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">1,245</h3>
            </div>
            <div className="p-2 bg-orange-50 rounded-lg">
              <ShoppingBag className="h-5 w-5 text-primary" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="text-green-600 flex items-center font-medium">
              <ArrowUpRight className="h-4 w-4 mr-1" />
              8%
            </span>
            <span className="text-gray-500 ml-2">from last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Menu</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">45</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="text-red-600 flex items-center font-medium">
              <ArrowDownRight className="h-4 w-4 mr-1" />
              2%
            </span>
            <span className="text-gray-500 ml-2">from last month</span>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Reviews</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">4.8</h3>
            </div>
            <div className="p-2 bg-yellow-50 rounded-lg">
              <Star className="h-5 w-5 text-yellow-600" />
            </div>
          </div>
          <div className="flex items-center mt-4 text-sm">
            <span className="text-green-600 flex items-center font-medium">
              <ArrowUpRight className="h-4 w-4 mr-1" />
              14%
            </span>
            <span className="text-gray-500 ml-2">from last month</span>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Sales Chart */}
        <Card className="p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">
              Revenue Analytics
            </h3>
            <select className="text-sm border-gray-200 rounded-lg focus:ring-primary focus:border-primary">
              <option>This Week</option>
              <option>Last Week</option>
              <option>This Month</option>
            </select>
          </div>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} />
                <Tooltip contentStyle={{
                borderRadius: '8px',
                border: 'none',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'
              }} />
                <Line type="monotone" dataKey="sales" stroke="#FF6B35" strokeWidth={3} dot={{
                r: 4,
                fill: '#FF6B35',
                strokeWidth: 2,
                stroke: '#fff'
              }} activeDot={{
                r: 6
              }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Popular Items */}
        <Card className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-900">Popular Dishes</h3>
            <Button variant="ghost" size="sm" className="text-primary">
              View All
            </Button>
          </div>
          <div className="space-y-4">
            {mockProducts.slice(0, 4).map(product => <div key={product.id} className="flex items-center gap-4">
                <img src={product.image} alt={product.name} className="h-12 w-12 rounded-lg object-cover" />
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium text-gray-900 truncate">
                    {product.name}
                  </h4>
                  <p className="text-xs text-gray-500">
                    {product.soldCount} orders
                  </p>
                </div>
                <span className="text-sm font-bold text-gray-900">
                  ${product.price}
                </span>
              </div>)}
          </div>
        </Card>
      </div>

      {/* Recent Orders */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex items-center justify-between">
          <h3 className="text-lg font-bold text-gray-900">Recent Orders</h3>
          <Button variant="outline" size="sm">
            View All Orders
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Customer</th>
                <th className="px-6 py-4">Menu</th>
                <th className="px-6 py-4">Total Payment</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {mockOrders.map(order => <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-medium text-gray-900">
                    #{order.id}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={order.customerAvatar} alt="" className="h-8 w-8 rounded-full" />
                      <span className="font-medium text-gray-900">
                        {order.customerName}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {order.items.map(item => item.name).join(', ')}
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    ${order.total.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={order.status === 'completed' ? 'success' : order.status === 'pending' ? 'warning' : order.status === 'cancelled' ? 'destructive' : 'default'}>
                      {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                      View Details
                    </Button>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>
    </div>;
}