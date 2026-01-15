import React, { useState } from 'react';
import { Search, Filter, Eye, CreditCard, XCircle, CheckCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Tabs } from '../components/ui/Tabs';
import { mockOrders } from '../utils/mockData';
import { useNavigate } from 'react-router-dom';
export function Orders() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('all');
  const tabs = [{
    id: 'all',
    label: 'All',
    count: 125
  }, {
    id: 'pending',
    label: 'Pending',
    count: 12
  }, {
    id: 'approved',
    label: 'Approved',
    count: 5
  }, {
    id: 'ready',
    label: 'Ready',
    count: 8
  }, {
    id: 'completed',
    label: 'Completed',
    count: 95
  }, {
    id: 'cancelled',
    label: 'Cancelled',
    count: 5
  }];
  const filteredOrders = activeTab === 'all' ? mockOrders : mockOrders.filter(o => o.status === activeTab);
  return <div className="space-y-6">
      {/* Header & Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="w-full sm:w-auto overflow-x-auto" />

        <div className="flex items-center gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
            <input type="text" placeholder="Search orders..." className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-primary focus:border-primary" />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* Orders Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredOrders.map(order => <Card key={order.id} className="flex flex-col">
            {/* Header */}
            <div className="p-4 border-b border-gray-100 flex justify-between items-start">
              <div className="flex items-center gap-3">
                <img src={order.customerAvatar} alt="" className="h-10 w-10 rounded-full" />
                <div>
                  <h4 className="font-bold text-gray-900">
                    {order.customerName}
                  </h4>
                  <p className="text-xs text-gray-500">#{order.id}</p>
                </div>
              </div>
              <Badge variant={order.status === 'completed' ? 'success' : order.status === 'pending' ? 'warning' : order.status === 'cancelled' ? 'destructive' : 'default'}>
                {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
              </Badge>
            </div>

            {/* Items */}
            <div className="p-4 flex-1 space-y-3">
              {order.items.map(item => <div key={item.id} className="flex justify-between items-center text-sm">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-900">
                      {item.quantity}x
                    </span>
                    <span className="text-gray-600 truncate max-w-[140px]">
                      {item.name}
                    </span>
                  </div>
                  <span className="text-gray-900 font-medium">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>)}

              <div className="pt-3 mt-3 border-t border-dashed border-gray-200 flex justify-between items-center font-bold text-gray-900">
                <span>Total</span>
                <span className="text-lg">${order.total.toFixed(2)}</span>
              </div>

              <div className="text-xs text-gray-500 flex items-center justify-between">
                <span>Pickup: {order.pickupTime}</span>
                <span className={`font-medium ${order.paymentStatus === 'paid' ? 'text-green-600' : 'text-red-600'}`}>
                  {order.paymentStatus.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 bg-gray-50 border-t border-gray-100 grid grid-cols-2 gap-3">
              <Button variant="outline" size="sm" onClick={() => navigate(`/orders/${order.id}`)} className="w-full">
                See Details
              </Button>
              {order.status === 'pending' ? <Button size="sm" className="w-full bg-green-600 hover:bg-green-700">
                  Approve Order
                </Button> : order.status === 'approved' ? <Button size="sm" className="w-full">
                  Mark Ready
                </Button> : <Button size="sm" variant="ghost" disabled className="w-full">
                  {order.status === 'completed' ? 'Completed' : 'No Action'}
                </Button>}
            </div>
          </Card>)}
      </div>
    </div>;
}