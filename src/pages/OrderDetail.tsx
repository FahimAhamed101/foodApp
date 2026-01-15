import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Phone, Mail, Clock, MapPin, Printer, Download } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { mockOrders } from '../utils/mockData';
export function OrderDetail() {
  const {
    id
  } = useParams();
  const navigate = useNavigate();
  const order = mockOrders.find(o => o.id === id) || mockOrders[0]; // Fallback for demo
  return <div className="max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/orders')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              Order #{order.id}
            </h1>
            <p className="text-sm text-gray-500">{order.date}</p>
          </div>
          <Badge variant={order.status === 'completed' ? 'success' : order.status === 'pending' ? 'warning' : order.status === 'cancelled' ? 'destructive' : 'default'} className="ml-2">
            {order.status.toUpperCase()}
          </Badge>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Printer className="h-4 w-4 mr-2" />
            Print
          </Button>
          <Button>
            <Download className="h-4 w-4 mr-2" />
            Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card className="overflow-hidden">
            <div className="p-6 border-b border-gray-100">
              <h3 className="font-bold text-gray-900">Order Items</h3>
            </div>
            <div className="divide-y divide-gray-100">
              {order.items.map(item => <div key={item.id} className="p-6 flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="h-16 w-16 rounded-lg object-cover" />
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-500">
                      Qty: {item.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-gray-900">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>)}
            </div>
            <div className="bg-gray-50 p-6 space-y-3">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Tax</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600">
                <span>Platform Fee</span>
                <span>${order.platformFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-bold text-lg text-gray-900 pt-3 border-t border-gray-200">
                <span>Total</span>
                <span>${order.total.toFixed(2)}</span>
              </div>
            </div>
          </Card>

          {/* Timeline */}
          <Card className="p-6">
            <h3 className="font-bold text-gray-900 mb-6">Order Status</h3>
            <div className="relative pl-8 space-y-8 before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-200">
              <div className="relative">
                <div className="absolute -left-[29px] top-1 h-4 w-4 rounded-full bg-green-500 ring-4 ring-white" />
                <h4 className="font-medium text-gray-900">Order Placed</h4>
                <p className="text-sm text-gray-500">{order.date}</p>
              </div>
              <div className="relative">
                <div className={`absolute -left-[29px] top-1 h-4 w-4 rounded-full ring-4 ring-white ${['approved', 'ready', 'completed'].includes(order.status) ? 'bg-green-500' : 'bg-gray-300'}`} />
                <h4 className="font-medium text-gray-900">Order Confirmed</h4>
                <p className="text-sm text-gray-500">
                  Waiting for restaurant confirmation
                </p>
              </div>
              <div className="relative">
                <div className={`absolute -left-[29px] top-1 h-4 w-4 rounded-full ring-4 ring-white ${['ready', 'completed'].includes(order.status) ? 'bg-green-500' : 'bg-gray-300'}`} />
                <h4 className="font-medium text-gray-900">Ready for Pickup</h4>
                <p className="text-sm text-gray-500">
                  Estimated: {order.pickupTime}
                </p>
              </div>
              <div className="relative">
                <div className={`absolute -left-[29px] top-1 h-4 w-4 rounded-full ring-4 ring-white ${order.status === 'completed' ? 'bg-green-500' : 'bg-gray-300'}`} />
                <h4 className="font-medium text-gray-900">Completed</h4>
                <p className="text-sm text-gray-500">
                  Order picked up by customer
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">Customer Details</h3>
            <div className="flex items-center gap-4 mb-6">
              <img src={order.customerAvatar} alt="" className="h-12 w-12 rounded-full" />
              <div>
                <h4 className="font-medium text-gray-900">
                  {order.customerName}
                </h4>
                <p className="text-xs text-green-600 font-medium">
                  Verified Customer
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Mail className="h-4 w-4" />
                </div>
                <span className="truncate">{order.customerEmail}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <div className="p-2 bg-gray-100 rounded-lg">
                  <Phone className="h-4 w-4" />
                </div>
                <span>{order.customerPhone}</span>
              </div>
            </div>
            <div className="mt-6 pt-6 border-t border-gray-100">
              <Button variant="outline" className="w-full">
                Message Customer
              </Button>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">Pickup Information</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Pickup Time</p>
                  <p className="text-sm text-gray-500">{order.pickupTime}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Location</p>
                  <p className="text-sm text-gray-500">
                    123 Restaurant St, Food City, FC 12345
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <h3 className="font-bold text-gray-900 mb-4">Actions</h3>
            <div className="space-y-3">
              {order.status === 'pending' && <Button className="w-full bg-green-600 hover:bg-green-700">
                  Approve Order
                </Button>}
              {order.status === 'approved' && <Button className="w-full">Mark Ready for Pickup</Button>}
              {order.status === 'ready' && <Button className="w-full">Complete Order</Button>}
              {order.status !== 'cancelled' && order.status !== 'completed' && <Button variant="destructive" className="w-full">
                  Cancel Order
                </Button>}
            </div>
          </Card>
        </div>
      </div>
    </div>;
}