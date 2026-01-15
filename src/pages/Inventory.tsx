import React from 'react';
import { Package, AlertTriangle, TrendingUp, RefreshCw } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Progress } from '../components/ui/Progress';
import { mockProducts } from '../utils/mockData';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
const inventoryTrend = [{
  name: 'Week 1',
  stock: 2400
}, {
  name: 'Week 2',
  stock: 1398
}, {
  name: 'Week 3',
  stock: 9800
}, {
  name: 'Week 4',
  stock: 3908
}];
export function Inventory() {
  return <div className="space-y-6">
      {/* Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Items</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">1,654</h3>
            </div>
            <div className="p-2 bg-blue-50 rounded-lg">
              <Package className="h-5 w-5 text-blue-600" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Low Stock</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">12</h3>
            </div>
            <div className="p-2 bg-orange-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-orange-600" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Available</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">1,540</h3>
            </div>
            <div className="p-2 bg-green-50 rounded-lg">
              <TrendingUp className="h-5 w-5 text-green-600" />
            </div>
          </div>
        </Card>
        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-500">Sold Out</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">102</h3>
            </div>
            <div className="p-2 bg-red-50 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-red-600" />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <Card className="p-6 lg:col-span-2">
          <h3 className="text-lg font-bold text-gray-900 mb-6">
            Supply Overview
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={inventoryTrend}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E5E7EB" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{
                fill: '#6B7280'
              }} />
                <Tooltip />
                <Line type="monotone" dataKey="stock" stroke="#FF6B35" strokeWidth={3} dot={{
                r: 4,
                fill: '#FF6B35'
              }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Quick Actions */}
        <Card className="p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-6">
            Quick Actions
          </h3>
          <div className="space-y-4">
            <Button className="w-full justify-between" variant="outline">
              <span>Low Stock Alert</span>
              <Badge variant="warning">12</Badge>
            </Button>
            <Button className="w-full justify-between" variant="outline">
              <span>Expiring Soon</span>
              <Badge variant="destructive">5</Badge>
            </Button>
            <Button className="w-full justify-between" variant="outline">
              <span>New Arrivals</span>
              <Badge variant="success">24</Badge>
            </Button>
          </div>
        </Card>
      </div>

      {/* Inventory Table */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="text-lg font-bold text-gray-900">Inventory Items</h3>
          <div className="flex gap-3">
            <Button variant="outline">Export</Button>
            <Button>Add Item</Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-6 py-4">Item Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 w-48">Stock Level</th>
                <th className="px-6 py-4">Qty</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {mockProducts.map(product => <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <img src={product.image} alt="" className="h-10 w-10 rounded-lg object-cover" />
                      <span className="font-medium text-gray-900">
                        {product.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-gray-500">
                    {product.category}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={product.status === 'available' ? 'success' : product.status === 'low-stock' ? 'warning' : 'destructive'}>
                      {product.status === 'available' ? 'Available' : product.status === 'low-stock' ? 'Low Stock' : 'Sold Out'}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Progress value={product.quantity * 5} // Mock percentage
                color={product.status === 'available' ? 'success' : product.status === 'low-stock' ? 'warning' : 'destructive'} />
                  </td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {product.quantity}
                  </td>
                  <td className="px-6 py-4">
                    <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Reorder
                    </Button>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>
    </div>;
}