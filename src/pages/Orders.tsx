import { useState, useMemo } from 'react';
import { Search, Eye, ShoppingBag, CircleDashed, PackageCheck, Truck, CheckCircle2, XCircle } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { useNavigate } from 'react-router-dom';
import { useGetProviderOrdersQuery, useSendOrderNotificationMutation } from '../services/providerApi';
import { mapOrders } from '../utils/apiMappers';

export function Orders() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [notifyingOrderId, setNotifyingOrderId] = useState<string | null>(null);

  const { data: ordersData } = useGetProviderOrdersQuery({ page: 1, limit: 200 });
  const [sendOrderNotification] = useSendOrderNotificationMutation();

  const orders = useMemo(() => {
    return mapOrders(ordersData);
  }, [ordersData]);

  const orderStats = useMemo(() => {
    return {
      All: orders.length,
      Pending: orders.filter(o => o.status === 'pending').length,
      Preparing: orders.filter(o => o.status === 'preparing').length,
      Ready: orders.filter(o => o.status === 'ready').length,
      PickedUp: orders.filter(o => o.status === 'picked_up').length,
      Completed: orders.filter(o => o.status === 'completed').length,
      Cancelled: orders.filter(o => o.status === 'cancelled').length,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    return orders.filter(order => {
      const normalizedActiveTab = activeTab.toLowerCase().replace(/\s+/g, '_');
      const matchesStatus = activeTab === 'All' || order.status.toLowerCase() === normalizedActiveTab;
      const matchesSearch = order.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.customerName.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesStatus && matchesSearch;
    });
  }, [activeTab, searchQuery, orders]);

  const statusList = ['All', 'Pending', 'Preparing', 'Ready', 'Picked Up', 'Completed', 'Cancelled'] as const;

  const handleSendNotification = async (
    orderId: string,
    type: 'pickup' | 'completed',
  ) => {
    try {
      setNotifyingOrderId(orderId);
      await sendOrderNotification({ orderId, type }).unwrap();
    } finally {
      setNotifyingOrderId(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Functional Search */}
      <div className="flex flex-col lg:flex-row justify-between items-end gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Manage Orders</h1>
          <p className="text-sm text-gray-500 font-medium mt-1">Manage and track your restaurant orders</p>
        </div>

        <div className="flex-1 w-full max-w-2xl relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 h-6 w-6 text-gray-400" />
          <input
            type="text"
            placeholder="Search Order ID or Customer Name..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-gray-100 rounded-[30px] py-6 pl-16 pr-8 text-sm font-bold shadow-sm focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all pr-32"
          />
          <div className="absolute right-6 top-1/2 -translate-y-1/2 flex items-center gap-3">
            <div className="h-10 w-px bg-gray-100 mx-2" />
          </div>
        </div>
      </div>

      {/* Status Filter Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {statusList.map(status => (
          <button
            key={status}
            onClick={() => setActiveTab(status)}
            className={`
              p-6 rounded-[32px] border-2 transition-all duration-300 text-left relative overflow-hidden group
              ${activeTab === status ? 'border-primary bg-primary text-white shadow-2xl shadow-primary/20 ring-4 ring-primary/5' : 'border-gray-50 bg-white hover:border-orange-100 hover:bg-orange-50/20'}
            `}
          >
            <div className={`p-3 rounded-2xl mb-4 w-fit transition-all duration-500 group-hover:scale-110 ${activeTab === status ? 'bg-white/20' : 'bg-gray-50'}`}>
              {status === 'Pending' && <CircleDashed className={`h-5 w-5 ${activeTab === status ? 'text-white' : 'text-orange-400'}`} />}
              {status === 'Preparing' && <Truck className={`h-5 w-5 ${activeTab === status ? 'text-white' : 'text-blue-400'}`} />}
              {status === 'Ready' && <PackageCheck className={`h-5 w-5 ${activeTab === status ? 'text-white' : 'text-green-400'}`} />}
              {status === 'Picked Up' && <CheckCircle2 className={`h-5 w-5 ${activeTab === status ? 'text-white' : 'text-emerald-500'}`} />}
              {status === 'Completed' && <CheckCircle2 className={`h-5 w-5 ${activeTab === status ? 'text-white' : 'text-green-600'}`} />}
              {status === 'Cancelled' && <XCircle className={`h-5 w-5 ${activeTab === status ? 'text-white' : 'text-red-400'}`} />}
              {status === 'All' && <ShoppingBag className={`h-5 w-5 ${activeTab === status ? 'text-white' : 'text-gray-400'}`} />}
            </div>
            <h4 className={`text-sm tracking-tight ${activeTab === status ? 'font-black' : 'font-bold text-gray-500'}`}>{status}</h4>
            <div className="flex items-baseline gap-1 mt-1">
              <span className={`text-3xl font-black ${activeTab === status ? 'text-white' : 'text-gray-900'}`}>
                {status === 'All' ? orderStats.All :
                    status === 'Pending' ? orderStats.Pending :
                    status === 'Preparing' ? orderStats.Preparing :
                      status === 'Ready' ? orderStats.Ready :
                        status === 'Picked Up' ? orderStats.PickedUp :
                          status === 'Completed' ? orderStats.Completed : orderStats.Cancelled}
              </span>
              {activeTab === status && <div className="absolute top-2 right-2 p-1 bg-white/20 rounded-full"><CheckCircle2 className="h-4 w-4 text-white" /></div>}
            </div>
          </button>
        ))}
      </div>

      {/* Orders Table */}
      <Card className="overflow-hidden border-none shadow-2xl shadow-gray-200/50 rounded-[40px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-gray-50/50 border-b border-gray-100">
              <tr>
                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Order ID</th>
                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Customer</th>
                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Logistics</th>
                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Pricing</th>
                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                <th className="px-8 py-6 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredOrders.length > 0 ? filteredOrders.map(order => (
                <tr key={order.id} className="hover:bg-gray-50/50 transition-colors group">
                  <td className="px-8 py-6">
                    <p className="text-base font-black text-gray-900 tracking-tight">#{order.id}</p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-tighter">{order.date}</p>
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-4">
                      {order.customerAvatar ? (
                        <img src={order.customerAvatar} alt="" className="h-12 w-12 rounded-2xl object-cover ring-2 ring-gray-50 shadow-sm" />
                      ) : (
                        <div className="h-12 w-12 rounded-2xl bg-gray-100 ring-2 ring-gray-50 shadow-sm" />
                      )}
                      <div>
                        <p className="font-black text-gray-900 text-sm tracking-tight">{order.customerName || '—'}</p>
                        <p className="text-[10px] text-gray-400 font-bold tracking-widest mt-0.5 uppercase">Premium Client</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-xs font-bold text-gray-600 line-clamp-1 max-w-[200px]">
                      {order.items.length
                        ? order.items.map(item => item.name).join(', ')
                        : (order.logisticsType || '—')}
                    </p>
                    <p className="text-[10px] text-primary font-black mt-1 uppercase tracking-widest">
                      {order.items.length
                        ? `${order.items.length} Items Ordered`
                        : (order.paymentMethod || '—')}
                    </p>
                  </td>
                  <td className="px-8 py-6">
                    <p className="text-sm font-black text-gray-900 tracking-tight">${order.total.toFixed(2)}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <div className={`h-1.5 w-1.5 rounded-full ${order.paymentStatus === 'paid' ? 'bg-green-500' : 'bg-yellow-500'}`} />
                      <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">{order.paymentStatus}</span>
                    </div>
                  </td>
                  <td className="px-8 py-6">
                    <Badge variant={
                      order.status === 'completed' || order.status === 'picked_up' ? 'success' :
                        order.status === 'cancelled' ? 'destructive' : 'warning'
                    } className="capitalize text-[10px] font-black px-4 py-1.5 rounded-xl shadow-sm uppercase tracking-widest">
                      {order.status}
                    </Badge>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <Button
                        size="sm"
                        className="h-10 rounded-2xl px-4 font-black uppercase tracking-widest text-[10px]"
                        onClick={() => handleSendNotification(order.id, 'pickup')}
                        disabled={notifyingOrderId === order.id}
                      >
                        {notifyingOrderId === order.id ? 'Sending...' : 'Order Pickup'}
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-10 rounded-2xl px-4 font-black uppercase tracking-widest text-[10px]"
                        onClick={() => handleSendNotification(order.id, 'completed')}
                        disabled={notifyingOrderId === order.id}
                      >
                        {notifyingOrderId === order.id ? 'Sending...' : 'Order Complete'}
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-12 w-12 rounded-2xl bg-gray-50 hover:bg-white shadow-xl shadow-gray-200/50 text-gray-400 hover:text-primary border border-gray-100 hover:border-primary/20 transition-all opacity-100"
                        onClick={() => navigate(`/orders/${order.id}`)}
                      >
                        <Eye className="h-6 w-6" />
                      </Button>
                    </div>
                  </td>
                </tr>
              )) : (
                <tr>
                  <td colSpan={6} className="py-32 text-center">
                    <div className="mb-6 inline-flex p-8 bg-gray-50 rounded-[40px] text-gray-200">
                      <ShoppingBag className="h-16 w-16" />
                    </div>
                    <h4 className="text-2xl font-black text-gray-900 tracking-tight text-center">No Orders Found</h4>
                    <p className="text-gray-400 font-bold mt-2">Try adjusting your filters or search query.</p>
                    <Button
                      variant="outline"
                      className="mt-10 rounded-2xl h-14 px-10 font-black uppercase tracking-widest text-[10px]"
                      onClick={() => { setActiveTab('All'); setSearchQuery(''); }}
                    >
                      Clear Filters
                    </Button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
