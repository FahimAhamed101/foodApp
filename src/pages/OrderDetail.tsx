import { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft, Phone, Mail, Clock, MapPin, Download,
  CheckCircle2, CircleDashed, PackageCheck, Truck,
  XCircle, ShoppingBag
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useGetOrderByIdQuery, useUpdateOrderStatusMutation } from '../services/providerApi';
import { mapOrder } from '../utils/apiMappers';
import type { Order } from '../types';

export function OrderDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data: orderData, isLoading, isError } = useGetOrderByIdQuery(id || '', { skip: !id });
  const [updateOrderStatus] = useUpdateOrderStatusMutation();

  const [order, setOrder] = useState<Order | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);

  useEffect(() => {
    if (orderData) {
      setOrder(mapOrder(orderData));
    }
  }, [orderData]);

  const confirmCancel = async () => {
    await handleStatusUpdate('cancelled');
    setShowCancelModal(false);
  };

  const handleStatusUpdate = async (newStatus: Exclude<Order['status'], 'pending'>) => {
    if (!order?.id) return;
    try {
      await updateOrderStatus({ orderId: order.id, status: newStatus }).unwrap();
      setOrder((prev) => (prev ? { ...prev, status: newStatus } : prev));
    } catch {
      setOrder((prev) => (prev ? { ...prev, status: newStatus } : prev));
    }
  };

  const handleInvoice = () => {
    if (!order) return;
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const invoiceHtml = `
      <html>
        <head>
          <title>Invoice - ${order.id}</title>
          <style>
            body { font-family: sans-serif; padding: 40px; color: #333; }
            .header { display: flex; justify-between; margin-bottom: 40px; border-bottom: 2px solid #eee; padding-bottom: 20px; }
            .logo-section { display: flex; align-items: center; gap: 15px; }
            .logo-circle { width: 40px; height: 40px; background: #FF6B35; border-radius: 8px; }
            .res-name { font-size: 24px; font-bold; }
            .invoice-title { font-size: 32px; font-weight: bold; color: #FF6B35; }
            .info-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 40px; margin-bottom: 40px; }
            .section-title { font-weight: bold; text-transform: uppercase; font-size: 12px; color: #888; margin-bottom: 10px; }
            table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
            th { text-align: left; border-bottom: 2px solid #eee; padding: 10px; color: #666; }
            td { padding: 10px; border-bottom: 1px solid #eee; }
            .totals { float: right; width: 300px; }
            .total-row { display: flex; justify-content: space-between; padding: 5px 0; }
            .grand-total { border-top: 2px solid #FF6B35; margin-top: 10px; padding-top: 10px; font-weight: bold; font-size: 18px; }
            @media print { .no-print { display: none; } }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="logo-section">
              <div class="logo-circle"></div>
              <div>
                <div class="res-name">Reztro Restaurant</div>
                <div style="font-size: 12px; color: #666;">123 Restaurant St, Food City, FC 12345</div>
              </div>
            </div>
            <div class="invoice-title">INVOICE</div>
          </div>

          <div class="info-grid">
            <div>
              <div class="section-title">Billed To</div>
              <div style="font-weight: bold;">${order.customerName}</div>
              <div>${order.customerEmail}</div>
              <div>${order.customerPhone}</div>
            </div>
            <div style="text-align: right;">
              <div class="section-title">Order Details</div>
              <div>Order ID: <strong>#${order.id}</strong></div>
              <div>Date: ${order.date}</div>
              <div>Payment: <strong>${order.paymentStatus.toUpperCase()}</strong></div>
            </div>
          </div>

          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th style="text-align: center;">Qty</th>
                <th style="text-align: right;">Price</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${order.items.map(item => `
                <tr>
                  <td>${item.name}</td>
                  <td style="text-align: center;">${item.quantity}</td>
                  <td style="text-align: right;">$${item.price.toFixed(2)}</td>
                  <td style="text-align: right;">$${(item.price * item.quantity).toFixed(2)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="totals">
            <div class="total-row"><span>Subtotal</span><span>$${order.subtotal.toFixed(2)}</span></div>
            <div class="total-row"><span>Tax</span><span>$${order.tax.toFixed(2)}</span></div>
            <div class="total-row"><span>Service Fee</span><span>$${order.platformFee.toFixed(2)}</span></div>
            <div class="total-row grand-total"><span>Total</span><span>$${order.total.toFixed(2)}</span></div>
          </div>

          <div style="margin-top: 100px; font-size: 12px; color: #888; text-align: center;">
            Thank you for your business! This is a computer generated invoice.
          </div>

          <script>
            window.onload = () => {
              window.print();
              // window.close(); // Uncomment if you want it to close after print dialog
            };
          </script>
        </body>
      </html>
    `;
    printWindow.document.write(invoiceHtml);
    printWindow.document.close();
  };

  const timeline = [
    { label: 'Order Placed', status: 'pending', icon: CircleDashed, desc: 'Awaiting restaurant confirmation' },
    { label: 'Preparing', status: 'preparing', icon: Truck, desc: 'Chef is preparing your food' },
    { label: 'Ready for Pickup', status: 'ready', icon: PackageCheck, desc: 'Order is ready at the counter' },
    { label: 'Picked Up', status: 'picked_up', icon: CheckCircle2, desc: 'Customer picked up the order' },
    { label: 'Completed', status: 'completed', icon: CheckCircle2, desc: 'Order flow finished' }
  ];

  const currentStep = useMemo(() => {
    if (!order) return -1;
    const idx = timeline.findIndex(t => t.status === order.status);
    return idx === -1 && order.status === 'cancelled' ? -1 : idx;
  }, [order]);

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-12">
        <Card className="p-8 text-sm text-gray-400">Loading order details...</Card>
      </div>
    );
  }

  if (isError || !order) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-12">
        <Card className="p-8 text-sm text-gray-400">No order data available.</Card>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate('/orders')} className="hover:bg-primary/10 text-primary">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black text-gray-900 tracking-tight">
                Order #{order.id}
              </h1>
              <Badge variant={
                order.status === 'completed' || order.status === 'picked_up' ? 'success' :
                  order.status === 'cancelled' ? 'destructive' : 'warning'
              } className="capitalize rounded-xl px-4 py-1.5 font-black text-[10px] uppercase tracking-widest shadow-sm">
                {order.status}
              </Badge>
            </div>
            <p className="text-sm text-gray-400 font-bold mt-1">Placed on {order.date} • 14:32 PM</p>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {order.status !== 'cancelled' && order.status !== 'completed' && (
            <Button
              variant="outline"
              onClick={() => setShowCancelModal(true)}
              className="rounded-2xl h-12 px-6 font-black text-[10px] uppercase tracking-widest border-red-100 text-red-500 hover:bg-red-50 transition-all shadow-sm shadow-red-50/50 flex-1 sm:flex-none"
            >
              <XCircle className="h-4 w-4 mr-2" />
              Cancel Order
            </Button>
          )}
          <Button
            onClick={handleInvoice}
            className="rounded-2xl h-12 px-8 font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 bg-primary hover:bg-orange-600 flex-1 sm:flex-none"
          >
            <Download className="h-4 w-4 mr-2" />
            Invoice
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Order Items */}
          <Card className="overflow-hidden border-orange-100">
            <div className="p-6 border-b border-gray-100">
              <h3 className="font-black text-gray-900 flex items-center gap-2">
                <ShoppingBag className="h-5 w-5 text-primary" />
                Products Detail
              </h3>
            </div>
            <div className="divide-y divide-gray-100">
              {order.items.map(item => (
                <div key={item.id} className="p-6 flex items-center gap-4 hover:bg-orange-50/30 transition-colors">
                  {item.image ? (
                    <img src={item.image} alt={item.name} className="h-16 w-16 rounded-xl object-cover shadow-sm" />
                  ) : (
                    <div className="h-16 w-16 rounded-xl bg-gray-100" />
                  )}
                  <div className="flex-1">
                    <h4 className="font-bold text-gray-900">{item.name}</h4>
                    <p className="text-sm text-gray-500 font-medium">
                      Quantity: {item.quantity}
                    </p>
                  </div>
                  <span className="font-black text-gray-900 text-lg">
                    ${(item.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>
            <div className="bg-orange-50/30 p-6 space-y-3">
              <div className="flex justify-between text-sm text-gray-600 font-medium">
                <span>Subtotal</span>
                <span>${order.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 font-medium">
                <span>Estimated Tax (10%)</span>
                <span>${order.tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 font-medium">
                <span>Service Fee</span>
                <span>${order.platformFee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between font-black text-xl text-gray-900 pt-3 border-t border-orange-100">
                <span>Grand Total</span>
                <span className="text-primary">${order.total.toFixed(2)}</span>
              </div>
            </div>
          </Card>

          {/* Status Timeline */}
          <Card className="p-8 border-orange-100">
            <h3 className="font-black text-gray-900 mb-8 border-b border-gray-100 pb-4">Order Status</h3>
            <div className="relative space-y-8">
              {order.status === 'cancelled' ? (
                <div className="flex items-center gap-4 p-4 bg-red-50 rounded-xl border border-red-100">
                  <div className="h-10 w-10 rounded-full bg-red-100 flex items-center justify-center">
                    <XCircle className="h-6 w-6 text-red-600" />
                  </div>
                  <div>
                    <h4 className="font-black text-red-900">Order Cancelled</h4>
                    <p className="text-sm text-red-600">This order has been cancelled and will not be processed.</p>
                  </div>
                </div>
              ) : (
                <div className="relative pl-8 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-gray-100">
                  {timeline.map((step, idx) => {
                    const isCompleted = idx <= currentStep;
                    const isCurrent = idx === currentStep;

                    return (
                      <div key={idx} className={`relative mb-8 last:mb-0 ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>
                        <div className={`
                          absolute -left-[30px] top-0.5 h-5 w-5 rounded-full border-4 border-white shadow-sm ring-1 ring-gray-100
                          ${isCompleted ? 'bg-primary' : 'bg-gray-200'}
                          ${isCurrent ? 'animate-pulse ring-primary/30' : ''}
                        `} />
                        <div className="flex items-start gap-3">
                          <step.icon className={`h-5 w-5 mt-0.5 ${isCompleted ? 'text-primary' : 'text-gray-300'}`} />
                          <div>
                            <h4 className={`font-black ${isCompleted ? 'text-gray-900' : 'text-gray-400'}`}>{step.label}</h4>
                            <p className="text-sm font-medium">{step.desc}</p>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>
        </div>

        {/* Sidebar Info */}
        <div className="space-y-6">
          <Card className="p-6 border-orange-100 bg-white">
            <h3 className="font-black text-gray-900 mb-6 border-b border-gray-50 pb-2">Customer Info</h3>
            <div className="flex items-center gap-4 mb-6">
              {order.customerAvatar ? (
                <img src={order.customerAvatar} alt="" className="h-14 w-14 rounded-2xl shadow-md border-2 border-orange-50" />
              ) : (
                <div className="h-14 w-14 rounded-2xl bg-gray-100 border-2 border-orange-50" />
              )}
              <div>
                <h4 className="font-black text-gray-900 text-lg">
                  {order.customerName}
                </h4>
                <div className="inline-flex items-center px-2 py-0.5 rounded bg-green-50 text-green-700 text-[10px] font-black uppercase tracking-wider">
                  Verified User
                </div>
              </div>
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                <Mail className="h-4 w-4 text-primary" />
                <span className="truncate font-medium">{order.customerEmail}</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600 bg-gray-50 p-3 rounded-xl">
                <Phone className="h-4 w-4 text-primary" />
                <span className="font-medium">{order.customerPhone}</span>
              </div>
            </div>
          </Card>

          <Card className="p-8 border-none shadow-xl shadow-gray-200/50 rounded-[32px] bg-white overflow-hidden relative">
            <h3 className="font-black text-gray-900 mb-8 border-b border-gray-50 pb-4 tracking-tight uppercase text-[10px] tracking-widest text-gray-400">Actions</h3>
            <div className="space-y-4">
              <div className="p-6 bg-orange-50/50 rounded-[28px] border-2 border-orange-100 mb-6">
                <p className="text-[10px] uppercase font-black text-orange-600 tracking-widest mb-4">Update Status</p>
                <div className="grid grid-cols-1 gap-3">
                  <Button
                    variant={order.status === 'preparing' ? 'primary' : 'outline'}
                    size="sm"
                    className={`w-full h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${order.status === 'preparing' ? 'shadow-lg shadow-primary/20 scale-[1.02]' : ''}`}
                    onClick={() => handleStatusUpdate('preparing')}
                    disabled={order.status === 'cancelled' || order.status === 'picked_up' || order.status === 'completed'}
                  >
                    Confirm Order
                  </Button>
                  <Button
                    variant={order.status === 'ready' ? 'primary' : 'outline'}
                    size="sm"
                    className={`w-full h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${order.status === 'ready' ? 'shadow-lg shadow-primary/20 scale-[1.02]' : ''}`}
                    onClick={() => handleStatusUpdate('ready')}
                    disabled={order.status === 'cancelled' || order.status === 'picked_up' || order.status === 'completed'}
                  >
                    Set Ready
                  </Button>
                  <Button
                    variant={order.status === 'picked_up' ? 'primary' : 'outline'}
                    size="sm"
                    className={`w-full h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${order.status === 'picked_up' ? 'shadow-lg shadow-primary/20 scale-[1.02]' : ''}`}
                    onClick={() => handleStatusUpdate('picked_up')}
                    disabled={order.status === 'cancelled' || order.status === 'completed'}
                  >
                    Mark Picked Up
                  </Button>
                  <Button
                    variant={order.status === 'completed' ? 'primary' : 'outline'}
                    size="sm"
                    className={`w-full h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all ${order.status === 'completed' ? 'shadow-lg shadow-primary/20 scale-[1.02]' : ''}`}
                    onClick={() => handleStatusUpdate('completed')}
                    disabled={order.status !== 'picked_up' && order.status !== 'completed'}
                  >
                    Order Completed
                  </Button>
                </div>
              </div>

              {order.status !== 'cancelled' && order.status !== 'completed' && (
                <Button
                  variant="destructive"
                  className="w-full h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-xl shadow-red-100"
                  onClick={() => setShowCancelModal(true)}
                >
                  Cancel Order
                </Button>
              )}
            </div>
          </Card>

          <Card className="p-6 border-orange-100 bg-white">
            <h3 className="font-black text-gray-900 mb-4 border-b border-gray-50 pb-2">Pickup Details</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-50 rounded-lg">
                  <Clock className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-black text-xs text-gray-400 uppercase">Estimated Time</p>
                  <p className="font-bold text-gray-900">{order.pickupTime}</p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="p-2 bg-orange-50 rounded-lg">
                  <MapPin className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-black text-xs text-gray-400 uppercase">Pickup Location</p>
                  <p className="text-sm font-bold text-gray-900">
                    123 Restaurant St, Food City, FC 12345
                  </p>
                </div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Cancel Confirmation Modal */}
      {showCancelModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in duration-300">
          <Card className="max-w-md w-full p-10 rounded-[40px] border-none shadow-2xl relative overflow-hidden bg-white">
            <div className="absolute top-0 left-0 w-full h-2 bg-red-500" />
            <div className="text-center">
              <div className="mx-auto h-20 w-20 bg-red-50 rounded-[30px] flex items-center justify-center mb-6 shadow-lg shadow-red-100">
                <XCircle className="h-10 w-10 text-red-600" />
              </div>
              <h2 className="text-2xl font-black text-gray-900 tracking-tight">Cancel this order?</h2>
              <p className="text-gray-500 font-medium mt-4 leading-relaxed">
                Are you sure you want to cancel order <span className="text-gray-900 font-black">#{order.id}</span>? This action will immediately notify the client and halt all processes.
              </p>
              <div className="flex gap-4 mt-10">
                <Button
                  variant="outline"
                  className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px]"
                  onClick={() => setShowCancelModal(false)}
                >
                  Go Back
                </Button>
                <Button
                  variant="destructive"
                  className="flex-1 h-14 rounded-2xl font-black uppercase tracking-widest text-[10px] shadow-lg shadow-red-200"
                  onClick={confirmCancel}
                >
                  Cancel Order
                </Button>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

