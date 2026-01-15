import React from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Download, Calendar } from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
const salesData = [{
  name: 'Mon',
  sales: 4000,
  orders: 240
}, {
  name: 'Tue',
  sales: 3000,
  orders: 139
}, {
  name: 'Wed',
  sales: 2000,
  orders: 980
}, {
  name: 'Thu',
  sales: 2780,
  orders: 390
}, {
  name: 'Fri',
  sales: 1890,
  orders: 480
}, {
  name: 'Sat',
  sales: 2390,
  orders: 380
}, {
  name: 'Sun',
  sales: 3490,
  orders: 430
}];
const categoryData = [{
  name: 'Pizza',
  value: 400
}, {
  name: 'Burger',
  value: 300
}, {
  name: 'Seafood',
  value: 300
}, {
  name: 'Dessert',
  value: 200
}];
const COLORS = ['#FF6B35', '#10B981', '#3B82F6', '#F59E0B'];
export function Analytics() {
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Analytics Report</h1>
        <div className="flex gap-3">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Last 7 Days
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Export PDF
          </Button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="p-6">
          <p className="text-sm text-gray-500">Total Sales</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">$24,500</h3>
          <p className="text-xs text-green-600 mt-2 flex items-center">
            <span className="bg-green-100 px-1.5 py-0.5 rounded mr-1">
              +12%
            </span>{' '}
            vs last week
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-gray-500">Total Orders</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">1,240</h3>
          <p className="text-xs text-green-600 mt-2 flex items-center">
            <span className="bg-green-100 px-1.5 py-0.5 rounded mr-1">+5%</span>{' '}
            vs last week
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-gray-500">Avg. Order Value</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">$19.75</h3>
          <p className="text-xs text-red-600 mt-2 flex items-center">
            <span className="bg-red-100 px-1.5 py-0.5 rounded mr-1">-2%</span>{' '}
            vs last week
          </p>
        </Card>
        <Card className="p-6">
          <p className="text-sm text-gray-500">Customer Retention</p>
          <h3 className="text-2xl font-bold text-gray-900 mt-1">85%</h3>
          <p className="text-xs text-green-600 mt-2 flex items-center">
            <span className="bg-green-100 px-1.5 py-0.5 rounded mr-1">+8%</span>{' '}
            vs last week
          </p>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Trend */}
        <Card className="p-6">
          <h3 className="font-bold text-gray-900 mb-6">Sales Overview</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesData}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF6B35" stopOpacity={0.1} />
                    <stop offset="95%" stopColor="#FF6B35" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} />
                <Tooltip />
                <Area type="monotone" dataKey="sales" stroke="#FF6B35" fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Orders Trend */}
        <Card className="p-6">
          <h3 className="font-bold text-gray-900 mb-6">Orders Volume</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} />
                <Tooltip cursor={{
                fill: 'transparent'
              }} />
                <Bar dataKey="orders" fill="#3B82F6" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Category Distribution */}
        <Card className="p-6">
          <h3 className="font-bold text-gray-900 mb-6">Sales by Category</h3>
          <div className="h-80 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={categoryData} cx="50%" cy="50%" innerRadius={80} outerRadius={120} paddingAngle={5} dataKey="value">
                  {categoryData.map((entry, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Peak Hours */}
        <Card className="p-6">
          <h3 className="font-bold text-gray-900 mb-6">Peak Hours</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={[{
              hour: '10am',
              orders: 20
            }, {
              hour: '12pm',
              orders: 85
            }, {
              hour: '2pm',
              orders: 45
            }, {
              hour: '4pm',
              orders: 30
            }, {
              hour: '6pm',
              orders: 90
            }, {
              hour: '8pm',
              orders: 65
            }, {
              hour: '10pm',
              orders: 25
            }]}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="hour" axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} />
                <Tooltip cursor={{
                fill: 'transparent'
              }} />
                <Bar dataKey="orders" fill="#10B981" radius={[4, 4, 0, 0]} barSize={30} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>;
}