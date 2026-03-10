import { useState, useMemo } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Dropdown } from '../components/ui/Dropdown';
import { Modal } from '../components/ui/Modal';
import {
    TrendingUp, Calendar as CalendarIcon, Download,
    ShoppingBag, DollarSign,
    FileText
} from 'lucide-react';
import {
    AreaChart, Area, BarChart, Bar,
    PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid,
    Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { useGetProviderAnalyticsInsightsQuery, useGetProviderAnalyticsOverviewQuery } from '../services/providerApi';
import { objectToSeries } from '../utils/apiMappers';

const frequencyOptions = [
    { value: 'daily', label: 'Daily' },
    { value: 'weekly', label: 'Weekly' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'yearly', label: 'Yearly' },
    { value: 'custom', label: 'Custom Range' },
];

const COLORS = ['#FF7E00', '#10B981', '#3B82F6', '#F59E0B'];

export function Analytics() {
    const [filter, setFilter] = useState('monthly');
    const [showReportOverlay, setShowReportOverlay] = useState(false);
    const [showCalendar, setShowCalendar] = useState(false);

    const { data: insights } = useGetProviderAnalyticsInsightsQuery();
    const { data: overviewData } = useGetProviderAnalyticsOverviewQuery();
    const insightsPayload = (insights as any)?.data ?? insights;

    const stats = useMemo(() => {
        if (insightsPayload?.overview || overviewData) {
            const overview = insightsPayload?.overview ?? overviewData;
            return {
                revenue: Number(overview.totalRevenue ?? 0),
                orders: Number(overview.totalOrders ?? 0),
                aov: Number(overview.avgOrderValue ?? 0),
                retention: 85,
                topState: overview.topPerformingState || 'N/A',
            };
        }

        const multipliers: Record<string, number> = { daily: 0.1, weekly: 0.3, monthly: 1, yearly: 12, custom: 1 };
        const m = multipliers[filter] || 1;
        return {
            revenue: Math.round(24500 * m),
            orders: Math.round(1240 * m),
            aov: 19.75,
            retention: 85,
            topState: 'California'
        };
    }, [filter, insightsPayload, overviewData]);

    const salesData = useMemo(() => {
        if (insightsPayload?.revenuePerformance || insightsPayload?.orderDistribution) {
            const revenueSeries = objectToSeries(insightsPayload?.revenuePerformance, 'name', 'sales');
            const orderSeries = objectToSeries(insightsPayload?.orderDistribution, 'name', 'orders');
            const merged: Record<string, any> = {};

            revenueSeries.forEach((item: any) => {
                merged[item.name] = { name: item.name, sales: item.sales, orders: 0 };
            });
            orderSeries.forEach((item: any) => {
                if (!merged[item.name]) merged[item.name] = { name: item.name, sales: 0, orders: item.orders };
                else merged[item.name].orders = item.orders;
            });

            const result = Object.values(merged);
            if (result.length) return result;
        }

        const labels = filter === 'weekly' ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'] :
            filter === 'daily' ? ['12am', '4am', '8am', '12pm', '4pm', '8pm'] :
                ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
        return labels.map(label => ({
            name: label,
            sales: Math.floor(Math.random() * 5000) + 1000,
            orders: Math.floor(Math.random() * 500) + 50,
        }));
    }, [filter, insightsPayload]);

    const stateData = useMemo(() => {
        if (insightsPayload?.userDistributionByCity) {
            const entries = Object.entries(insightsPayload.userDistributionByCity);
            if (entries.length) {
                return entries.map(([name, users], index) => ({
                    name,
                    users: Number(users),
                    orders: 0,
                    color: COLORS[index % COLORS.length],
                }));
            }
        }
        return [
            { name: 'California', users: 1245, orders: 4500, color: '#FF7E00' },
            { name: 'Texas', users: 980, orders: 3200, color: '#10B981' },
            { name: 'New York', users: 850, orders: 2800, color: '#3B82F6' },
            { name: 'Florida', users: 720, orders: 2100, color: '#F59E0B' },
            { name: 'Illinois', users: 450, orders: 1200, color: '#8B5CF6' },
            { name: 'Pennsylvania', users: 380, orders: 950, color: '#6366F1' },
            { name: 'Ohio', users: 320, orders: 820, color: '#EC4899' },
        ];
    }, [insightsPayload]);

    const categoryData = useMemo<Array<{ name: string; value: number }>>(() => {
        if (insightsPayload?.categoryMix && Object.keys(insightsPayload.categoryMix).length) {
            return objectToSeries(insightsPayload.categoryMix, 'name', 'value').map((item: any) => ({
                name: String(item.name),
                value: Number(item.value) || 0,
            }));
        }
        return [
            { name: 'Pizza', value: 400 },
            { name: 'Burger', value: 300 },
            { name: 'Seafood', value: 300 },
            { name: 'Dessert', value: 200 }
        ];
    }, [insightsPayload]);

    const hourlyData = useMemo(() => {
        if (insightsPayload?.hourlyPeakActivity) {
            const entries = Object.entries(insightsPayload.hourlyPeakActivity).map(([hour, orders]) => ({
                hour,
                orders: Number(orders),
            }));
            if (entries.length) return entries;
        }
        return [
            { hour: '10am', orders: 20 },
            { hour: '12pm', orders: 85 },
            { hour: '2pm', orders: 45 },
            { hour: '4pm', orders: 30 },
            { hour: '6pm', orders: 90 },
            { hour: '8pm', orders: 65 }
        ];
    }, [insightsPayload]);

    const handleDownloadPDF = () => {
        const printContent = document.getElementById('report-detail-content');
        if (!printContent) return;

        const win = window.open('', '', 'width=900,height=900');
        if (!win) return;

        win.document.write(`
      <html>
        <head>
          <title>Analytics Report - ${new Date().toLocaleDateString()}</title>
          <script src="https://cdn.tailwindcss.com"></script>
          <style>
            @media print {
              .no-print { display: none; }
            }
          </style>
        </head>
        <body class="p-10 bg-white">
          <div class="mb-8 border-b-4 border-orange-500 pb-4 flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-black text-gray-900">SUSTAINABLE BITES</h1>
              <p class="text-orange-500 font-bold uppercase tracking-widest text-sm">Official Analytics Report</p>
            </div>
            <div class="text-right">
              <p class="text-sm font-bold text-gray-500">Generated on: ${new Date().toLocaleDateString()}</p>
              <p class="text-sm font-bold text-gray-500">Filter: ${filter.toUpperCase()}</p>
            </div>
          </div>
          ${printContent.innerHTML}
          <div class="mt-12 pt-8 border-t border-gray-100 text-center text-gray-400 text-xs font-bold uppercase tracking-widest">
            End of Report • Confidential
          </div>
        </body>
      </html>
    `);
        win.document.close();
        setTimeout(() => {
            win.print();
            win.close();
        }, 500);
    };

    const handleFilterChange = (val: string) => {
        setFilter(val);
        if (val === 'custom') setShowCalendar(true);
    };

    return (
        <div className="space-y-8 pb-12">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div>
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Analytics Insights</h1>
                    <p className="text-gray-500 font-medium">Deep dive into your performance metrics</p>
                </div>
                <div className="flex items-center gap-3 relative">
                    <Dropdown
                        options={frequencyOptions}
                        value={filter}
                        onChange={handleFilterChange}
                        className="w-48"
                    />
                    <Button
                        className="rounded-xl font-black shadow-lg shadow-primary/20 bg-primary hover:bg-orange-600 transition-all"
                        onClick={() => setShowReportOverlay(true)}
                    >
                        <FileText className="h-4 w-4 mr-2" />
                        Report
                    </Button>

                    {showCalendar && (
                        <div className="absolute top-full right-48 mt-2 z-50 animate-in fade-in slide-in-from-top-2 duration-300">
                            <Card className="p-4 border-none shadow-2xl bg-white ring-1 ring-black/5 w-80">
                                <div className="flex items-center gap-2 mb-4 text-primary font-black uppercase tracking-widest text-xs">
                                    <CalendarIcon className="h-4 w-4" />
                                    Select Range
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <input type="date" className="bg-gray-50 border-none rounded-xl text-xs p-2" />
                                    <input type="date" className="bg-gray-50 border-none rounded-xl text-xs p-2" />
                                </div>
                                <Button className="w-full mt-4 rounded-xl font-black h-10 text-xs" onClick={() => setShowCalendar(false)}>Apply</Button>
                            </Card>
                        </div>
                    )}
                </div>
            </div>

            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <Card className="p-6 border-none shadow-xl shadow-gray-200/50 bg-white relative overflow-hidden group">
                    <div className="absolute -right-4 -bottom-4 opacity-5 group-hover:scale-110 transition-transform">
                        <DollarSign className="h-24 w-24" />
                    </div>
                    <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-1">Total Revenue</p>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">${stats.revenue.toLocaleString()}</h3>
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-green-600 font-bold">
                        <TrendingUp className="h-3.5 w-3.5" />
                        <span>+12.4%</span>
                    </div>
                </Card>

                <Card className="p-6 border-none shadow-xl shadow-gray-200/50 bg-white relative overflow-hidden group">
                    <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-1">Total Orders</p>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">{stats.orders.toLocaleString()}</h3>
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-green-600 font-bold">
                        <ShoppingBag className="h-3.5 w-3.5" />
                        <span>+5.2%</span>
                    </div>
                </Card>

                <Card className="p-6 border-none shadow-xl shadow-gray-200/50 bg-white relative overflow-hidden group">
                    <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-1">Avg. Order Value</p>
                    <h3 className="text-2xl font-black text-gray-900 tracking-tight">${stats.aov}</h3>
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-red-500 font-bold">
                        <TrendingUp className="h-3.5 w-3.5 rotate-180" />
                        <span>-2.1%</span>
                    </div>
                </Card>

                <Card className="p-6 border-none shadow-xl shadow-gray-200/50 bg-white relative overflow-hidden group">
                    <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-1">Top Performing State</p>
                    <h3 className="text-2xl font-black text-primary tracking-tight">{stats.topState}</h3>
                    <div className="mt-4 flex items-center gap-1.5 text-xs text-primary font-bold">
                        <span>#{stateData[0].users.toLocaleString()} Active Users</span>
                    </div>
                </Card>
            </div>

            {/* Main Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <Card className="p-8 border-none shadow-xl shadow-gray-200/50 bg-white">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-8">Revenue Performance</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={salesData}>
                                <defs>
                                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#FF7E00" stopOpacity={0.1} />
                                        <stop offset="95%" stopColor="#FF7E00" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 800 }}
                                    dy={10}
                                />
                                <YAxis
                                    hide
                                />
                                <Tooltip
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                                />
                                <Area type="monotone" dataKey="sales" stroke="#FF7E00" strokeWidth={4} fillOpacity={1} fill="url(#colorSales)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-8 border-none shadow-xl shadow-gray-200/50 bg-white">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-8">Order Distribution</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={salesData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                                <XAxis
                                    dataKey="name"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 800 }}
                                    dy={10}
                                />
                                <YAxis hide />
                                <Tooltip cursor={{ fill: '#F9FAFB' }} />
                                <Bar dataKey="orders" fill="#3B82F6" radius={[6, 6, 6, 6]} barSize={24} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-8 border-none shadow-xl shadow-gray-200/50 bg-white lg:col-span-2">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest">User distribution by state</h3>
                        <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-widest text-gray-400">
                            <div className="flex items-center gap-1.5">
                                <div className="w-2 h-2 rounded-full bg-primary" />
                                Total Users
                            </div>
                        </div>
                    </div>
                    <div className="h-[450px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart
                                data={stateData}
                                layout="vertical"
                                margin={{ left: 20, right: 40, bottom: 20 }}
                            >
                                <CartesianGrid strokeDasharray="3 3" horizontal={true} vertical={false} stroke="#F3F4F6" />
                                <XAxis type="number" hide />
                                <YAxis
                                    dataKey="name"
                                    type="category"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#4B5563', fontSize: 11, fontWeight: 900 }}
                                    width={100}
                                />
                                <Tooltip
                                    cursor={{ fill: '#F9FAFB' }}
                                    contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.25)', padding: '16px' }}
                                />
                                <Bar dataKey="users" radius={[0, 20, 20, 0]} barSize={24}>
                                    {stateData.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} fillOpacity={0.9} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-8 border-none shadow-xl shadow-gray-200/50 bg-white">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-8">Category Mix</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={categoryData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={80}
                                    outerRadius={120}
                                    paddingAngle={8}
                                    dataKey="value"
                                    stroke="none"
                                >
                                    {categoryData.map((_, index) => <Cell key={index} fill={COLORS[index % COLORS.length]} />)}
                                </Pie>
                                <Tooltip />
                                <Legend iconType="circle" />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </Card>

                <Card className="p-8 border-none shadow-xl shadow-gray-200/50 bg-white">
                    <h3 className="text-sm font-black text-gray-400 uppercase tracking-widest mb-8">Hourly Peak Activity</h3>
                    <div className="h-80">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={hourlyData}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F3F4F6" />
                                <XAxis
                                    dataKey="hour"
                                    axisLine={false}
                                    tickLine={false}
                                    tick={{ fill: '#9CA3AF', fontSize: 10, fontWeight: 800 }}
                                    dy={10}
                                />
                                <YAxis hide />
                                <Tooltip cursor={{ fill: '#F9FAFB' }} />
                                <Bar dataKey="orders" fill="#10B981" radius={[6, 6, 6, 6]} barSize={24} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </Card>
            </div>

            {/* Report Overlay */}
            <Modal
                isOpen={showReportOverlay}
                onClose={() => setShowReportOverlay(false)}
                title="Comprehensive Analytics Review"
                size="lg"
            >
                <div id="report-detail-content" className="space-y-10 py-4">
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div className="p-4 bg-gray-50 rounded-2xl">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Sales</p>
                            <p className="text-xl font-black text-gray-900">${stats.revenue.toLocaleString()}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Orders</p>
                            <p className="text-xl font-black text-gray-900">{stats.orders}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">AOV</p>
                            <p className="text-xl font-black text-gray-900">${stats.aov}</p>
                        </div>
                        <div className="p-4 bg-gray-50 rounded-2xl">
                            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Top State</p>
                            <p className="text-xl font-black text-primary">{stats.topState}</p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="space-y-4">
                            <h4 className="font-black text-gray-900 uppercase tracking-widest text-xs">Category Breakdown</h4>
                            <div className="space-y-2">
                                {categoryData.map((cat, i) => (
                                    <div key={i} className="flex justify-between items-center p-3 bg-white ring-1 ring-gray-100 rounded-xl">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                                            <span className="font-bold text-gray-700">{cat.name}</span>
                                        </div>
                                        <span className="font-black text-gray-900">${(cat.value * 20).toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="space-y-4">
                            <h4 className="font-black text-gray-900 uppercase tracking-widest text-xs">Top Regions (User Base)</h4>
                            <div className="space-y-2">
                                {stateData.slice(0, 5).map((state, i) => (
                                    <div key={i} className="flex justify-between items-center p-3 bg-white ring-1 ring-gray-100 rounded-xl">
                                        <div className="flex items-center gap-3">
                                            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: state.color }} />
                                            <span className="font-bold text-gray-700">{state.name}</span>
                                        </div>
                                        <span className="font-black text-gray-900">{state.users.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    <div className="p-6 bg-primary/5 rounded-3xl border border-primary/10">
                        <h4 className="font-black text-primary uppercase tracking-widest text-xs mb-2">Performance Summary</h4>
                        <p className="text-sm text-gray-700 font-medium leading-relaxed">
                            Based on the {filter} data, your restaurant is showing a healthy {stats.revenue > 20000 ? 'growth' : 'stable'} trend.
                            The most popular category remains {categoryData[0].name}. Your user base is strongest in <span className="text-primary font-bold">{stats.topState}</span>,
                            where you have {stateData[0].users.toLocaleString()} active participants. We recommend focusing on
                            {stats.aov < 20 ? 'upselling strategies' : 'optimizing peak hour efficiency'} in lower performing states like {stateData[stateData.length - 1].name}.
                        </p>
                    </div>
                </div>

                <div className="flex gap-3 pt-8 border-t border-gray-100 mt-6 no-print">
                    <Button variant="outline" className="flex-1 rounded-xl h-12 font-bold" onClick={() => setShowReportOverlay(false)}>Cancel</Button>
                    <Button className="flex-1 rounded-xl h-12 font-black shadow-lg shadow-primary/30" onClick={handleDownloadPDF}>
                        <Download className="h-4 w-4 mr-2" />
                        Download PDF
                    </Button>
                </div>
            </Modal>
        </div>
    );
}
