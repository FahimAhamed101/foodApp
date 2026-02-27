import { useState, useMemo } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Dropdown } from '../components/ui/Dropdown';
import { Modal } from '../components/ui/Modal';
import {
  DollarSign, Download, CreditCard,
  Wallet, Search, Eye,
  FileText, CheckCircle2
} from 'lucide-react';
import { useGetProviderPaymentsHistoryQuery, useGetProviderPaymentsOverviewQuery } from '../services/providerApi';
import { mapTransactions } from '../utils/apiMappers';

const initialTransactions = [
  { id: 'TRX-9821', date: 'Oct 24, 2023', orderId: '#ORD-3523', amount: 28.6, fee: 0.5, net: 28.1, status: 'paid' },
  { id: 'TRX-9822', date: 'Oct 24, 2023', orderId: '#ORD-3524', amount: 32.0, fee: 0.5, net: 31.5, status: 'pending' },
  { id: 'TRX-9823', date: 'Oct 23, 2023', orderId: '#ORD-3525', amount: 39.5, fee: 0.5, net: 39.0, status: 'paid' },
  { id: 'TRX-9824', date: 'Oct 23, 2023', orderId: '#ORD-3526', amount: 15.5, fee: 0.5, net: 15.0, status: 'failed' },
  { id: 'TRX-9825', date: 'Oct 22, 2023', orderId: '#ORD-3527', amount: 45.0, fee: 0.5, net: 44.5, status: 'paid' },
];

const statusOptions = [
  { value: 'all', label: 'All Statuses' },
  { value: 'paid', label: 'Paid' },
  { value: 'pending', label: 'Pending' },
  { value: 'failed', label: 'Failed' },
];

const frequencyOptions = [
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'yearly', label: 'Yearly' },
];

export function Payments() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('weekly');
  const [selectedTrx, setSelectedTrx] = useState<any>(null);
  const [showExportModal, setShowExportModal] = useState(false);

  const { data: paymentsOverview } = useGetProviderPaymentsOverviewQuery();
  const { data: paymentsHistory } = useGetProviderPaymentsHistoryQuery({ page: 1, limit: 50 });
  const paymentsOverviewPayload = (paymentsOverview as any)?.data ?? paymentsOverview;

  const toNumber = (value: any, fallback = 0) => {
    if (typeof value === 'number') return value;
    if (typeof value === 'string') {
      const parsed = Number(value);
      return Number.isFinite(parsed) ? parsed : fallback;
    }
    return fallback;
  };
  const formatMoney = (value: any, fallback = 0) =>
    toNumber(value, fallback).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  const transactions = useMemo(() => {
    const raw = paymentsHistory?.payments || paymentsHistory;
    const mapped = mapTransactions(raw);
    return mapped.length ? mapped : initialTransactions;
  }, [paymentsHistory]);

  const filteredTransactions = useMemo(() => {
    return transactions.filter(trx => {
      const matchesSearch = trx.id.toLowerCase().includes(search.toLowerCase()) ||
        trx.orderId.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = statusFilter === 'all' || trx.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [search, statusFilter, transactions]);

  const handleDownloadPDF = () => {
    const printContent = document.getElementById('report-table-content');
    if (!printContent) return;

    const win = window.open('', '', 'width=900,height=900');
    if (!win) return;

    win.document.write(`
      <html>
        <head>
          <title>Payout Report - ${new Date().toLocaleDateString()}</title>
          <script src="https://cdn.tailwindcss.com"></script>
        </head>
        <body class="p-10 bg-white">
          <div class="mb-8 border-b-4 border-orange-500 pb-4 flex justify-between items-center">
            <div>
              <h1 class="text-3xl font-black text-gray-900">SUSTAINABLE BITES</h1>
              <p class="text-orange-500 font-bold uppercase tracking-widest text-sm">Payout & Transactions Report</p>
            </div>
            <div class="text-right text-gray-400 font-bold text-xs">
              <p>Generated: ${new Date().toLocaleDateString()}</p>
              <p>Filter: ${statusFilter.toUpperCase()}</p>
            </div>
          </div>
          <table class="w-full text-sm">
            ${printContent.innerHTML}
          </table>
          <div class="mt-8 p-4 bg-gray-50 rounded-xl">
             <p class="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Total Net Amount</p>
             <p class="text-xl font-black text-green-600">$${filteredTransactions.reduce((acc, curr) => acc + curr.net, 0).toFixed(2)}</p>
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

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Payments & Payouts</h1>
          <p className="text-gray-500 font-medium">Manage your earnings and transaction history</p>
        </div>
        <div className="flex items-center gap-3">
          <Button
            className="rounded-xl font-black shadow-lg shadow-primary/20 bg-primary hover:bg-orange-600"
            onClick={() => setShowExportModal(true)}
          >
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 border-none shadow-xl shadow-gray-200/50 flex flex-col justify-between group bg-white">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-green-50 text-green-600 rounded-2xl group-hover:scale-110 transition-transform">
              <DollarSign className="h-6 w-6" />
            </div>
            <Badge variant="success" className="font-black">+15%</Badge>
          </div>
          <div>
            <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-2 mt-4">Growth this Month</p>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">
              ${formatMoney(paymentsOverviewPayload?.growthThisMonth, 12450.5)}
            </h3>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-xl shadow-gray-200/50 flex flex-col justify-between group bg-white">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-orange-50 text-primary rounded-2xl group-hover:scale-110 transition-transform">
              <CreditCard className="h-6 w-6" />
            </div>
            <Badge variant="default" className="font-black">Active</Badge>
          </div>
          <div>
            <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-2 mt-4">Commission Paid</p>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">
              ${formatMoney(paymentsOverviewPayload?.commissionPaid, 425.5)}
            </h3>
          </div>
        </Card>

        <Card className="p-6 border-none shadow-xl shadow-gray-200/50 flex flex-col justify-between group bg-white">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl group-hover:scale-110 transition-transform">
              <Wallet className="h-6 w-6" />
            </div>
            <Badge variant="warning" className="font-black">Pending</Badge>
          </div>
          <div>
            <p className="text-gray-400 font-black text-[10px] uppercase tracking-widest mb-2 mt-4">Pending Payout</p>
            <h3 className="text-3xl font-black text-gray-900 tracking-tight">
              ${formatMoney(paymentsOverviewPayload?.pendingPayoutAmount, 2450.5)}
            </h3>
          </div>
        </Card>
      </div>

      {/* Transactions Section */}
      <div className="space-y-6">
        <div className="flex flex-col lg:flex-row justify-between items-end gap-6">
          <div className="flex-1 w-full max-w-xl relative group">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-primary transition-colors" />
            <input
              type="text"
              placeholder="Search Transaction ID or Order ID..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-white border border-gray-200 rounded-2xl py-4 pl-12 pr-4 text-sm font-medium focus:ring-4 focus:ring-primary/5 focus:border-primary transition-all shadow-sm"
            />
          </div>

          <div className="flex items-center gap-3 w-full lg:w-auto">
            <Dropdown
              options={frequencyOptions}
              value={dateFilter}
              onChange={setDateFilter}
              className="w-40"
            />
            <Dropdown
              options={statusOptions}
              value={statusFilter}
              onChange={setStatusFilter}
              className="w-40"
            />
          </div>
        </div>

        <Card className="overflow-hidden border-none shadow-xl shadow-gray-200/50">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-gray-50/50 border-b border-gray-100">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date & Time</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Details</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Amount</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                  <th className="px-8 py-5 text-[10px] font-black text-gray-400 uppercase tracking-widest"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTransactions.map(trx => (
                  <tr key={trx.id} className="hover:bg-gray-50/50 transition-colors group">
                    <td className="px-8 py-6">
                      <p className="text-sm font-black text-gray-900">{trx.date}</p>
                      <p className="text-xs text-gray-400 font-bold mt-0.5">14:32 PM</p>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-black text-gray-900">{trx.id}</p>
                        <span className="text-gray-300">•</span>
                        <p className="text-xs font-bold text-primary">{trx.orderId}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <p className="text-sm font-black text-gray-900">${trx.amount.toFixed(2)}</p>
                      <p className="text-[10px] text-red-500 font-black mt-0.5">-${trx.fee.toFixed(2)} NET</p>
                    </td>
                    <td className="px-8 py-6">
                      <Badge variant={trx.status === 'paid' ? 'success' : trx.status === 'pending' ? 'warning' : 'destructive'} className="rounded-lg px-3 py-1 font-black shadow-sm">
                        {trx.status.toUpperCase()}
                      </Badge>
                    </td>
                    <td className="px-8 py-6 text-right">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="rounded-xl text-gray-400 hover:text-primary hover:bg-primary/5 transition-all opacity-0 group-hover:opacity-100"
                        onClick={() => setSelectedTrx(trx)}
                      >
                        <Eye className="h-5 w-5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredTransactions.length === 0 && (
            <div className="py-20 text-center">
              <div className="mb-4 inline-flex p-4 bg-gray-50 rounded-full">
                <Search className="h-10 w-10 text-gray-300" />
              </div>
              <h4 className="text-lg font-black text-gray-900">No transactions found</h4>
              <p className="text-gray-400 text-sm font-medium mt-1">Try adjusting your filters or search term</p>
            </div>
          )}
        </Card>
      </div>

      {/* Detail Overlay */}
      <Modal
        isOpen={!!selectedTrx}
        onClose={() => setSelectedTrx(null)}
        title="Transaction Details"
      >
        {selectedTrx && (
          <div className="space-y-8 py-4">
            <div className="flex items-center justify-between pb-6 border-b border-gray-100">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Receipt ID</p>
                <h4 className="text-2xl font-black text-gray-900">{selectedTrx.id}</h4>
              </div>
              <Badge variant={selectedTrx.status === 'paid' ? 'success' : selectedTrx.status === 'pending' ? 'warning' : 'destructive'} className="h-10 px-6 font-black text-sm">
                {selectedTrx.status.toUpperCase()}
              </Badge>
            </div>

            <div className="grid grid-cols-2 gap-8">
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Order Summary</p>
                <p className="text-sm font-bold text-gray-700">{selectedTrx.orderId}</p>
                <p className="text-xs text-gray-400 font-medium mt-1">Sustainable Bites Order</p>
              </div>
              <div>
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Transaction Date</p>
                <p className="text-sm font-bold text-gray-700">{selectedTrx.date}</p>
                <p className="text-xs text-gray-400 font-medium mt-1">Processed at 02:32 PM</p>
              </div>
            </div>

            <div className="bg-gray-50 rounded-3xl p-8 space-y-4">
              <div className="flex justify-between items-center text-sm font-bold text-gray-500">
                <span>Gross Amount</span>
                <span className="text-gray-900">${selectedTrx.amount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-red-500">
                <span>Platform Fee</span>
                <span>-${selectedTrx.fee.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-sm font-bold text-gray-500">
                <span>Tax Withheld</span>
                <span className="text-gray-900">$0.00</span>
              </div>
              <div className="pt-4 border-t border-gray-200 mt-2 flex justify-between items-center">
                <span className="text-xs font-black text-gray-400 uppercase tracking-widest">Total Payout Net</span>
                <span className="text-2xl font-black text-green-600">${selectedTrx.net.toFixed(2)}</span>
              </div>
            </div>

            <div className="bg-blue-50/50 p-6 rounded-3xl border border-blue-100/50 flex items-start gap-4">
              <div className="p-2 bg-white rounded-xl shadow-sm">
                <CheckCircle2 className="h-5 w-5 text-blue-600" />
              </div>
              <p className="text-xs text-blue-700 font-medium leading-relaxed">
                This transaction has been successfully processed and will be available in your bank account within 2-3 business days depending on your bank's schedule.
              </p>
            </div>

            <div className="pt-4 flex gap-4 no-print">
              <Button variant="outline" className="flex-1 rounded-2xl h-12 font-bold" onClick={() => setSelectedTrx(null)}>Close View</Button>
              <Button className="flex-1 rounded-2xl h-12 font-black shadow-lg shadow-primary/30">
                <Download className="h-4 w-4 mr-2" />
                Print Receipt
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Export Report Modal */}
      <Modal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        title="Generate Payout Report"
        size="lg"
      >
        <div className="space-y-8 py-4">
          <div className="flex items-center gap-6 p-6 bg-primary/5 rounded-3xl border border-primary/10">
            <div className="p-4 bg-white rounded-2xl shadow-sm text-primary">
              <FileText className="h-8 w-8" />
            </div>
            <div>
              <h4 className="font-black text-gray-900 tracking-tight">Financial Statement Summary</h4>
              <p className="text-sm text-gray-500 font-medium mt-1">Reviewing {filteredTransactions.length} transactions for the current period</p>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl ring-1 ring-gray-100">
            <table id="report-table-content" className="w-full text-left">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Date</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">TRX ID</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest text-right">Net Amount</th>
                  <th className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredTransactions.map(trx => (
                  <tr key={trx.id}>
                    <td className="px-6 py-4 text-xs font-bold text-gray-700">{trx.date}</td>
                    <td className="px-6 py-4 text-xs font-bold text-gray-700">{trx.id}</td>
                    <td className="px-6 py-4 text-xs font-black text-gray-900 text-right">${trx.net.toFixed(2)}</td>
                    <td className="px-6 py-4 text-[10px] font-black text-gray-400 uppercase tracking-widest">{trx.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex gap-4 pt-6 no-print">
            <Button variant="outline" className="flex-1 rounded-2xl h-14 font-bold" onClick={() => setShowExportModal(false)}>Cancel</Button>
            <Button className="flex-1 rounded-2xl h-14 font-black shadow-lg shadow-primary/30" onClick={handleDownloadPDF}>
              <Download className="h-5 w-5 mr-3" />
              Download as PDF
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
