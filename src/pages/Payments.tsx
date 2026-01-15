import React from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { DollarSign, ArrowUpRight, Download, CreditCard, Wallet } from 'lucide-react';
const transactions = [{
  id: 'TRX-9821',
  date: 'Oct 24, 2023',
  orderId: '#ORD-3523',
  amount: 28.6,
  fee: 0.5,
  net: 28.1,
  status: 'paid'
}, {
  id: 'TRX-9822',
  date: 'Oct 24, 2023',
  orderId: '#ORD-3524',
  amount: 32.0,
  fee: 0.5,
  net: 31.5,
  status: 'pending'
}, {
  id: 'TRX-9823',
  date: 'Oct 23, 2023',
  orderId: '#ORD-3525',
  amount: 39.5,
  fee: 0.5,
  net: 39.0,
  status: 'paid'
}, {
  id: 'TRX-9824',
  date: 'Oct 23, 2023',
  orderId: '#ORD-3526',
  amount: 15.5,
  fee: 0.5,
  net: 15.0,
  status: 'failed'
}, {
  id: 'TRX-9825',
  date: 'Oct 22, 2023',
  orderId: '#ORD-3527',
  amount: 45.0,
  fee: 0.5,
  net: 44.5,
  status: 'paid'
}];
export function Payments() {
  return <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Payments & Payouts</h1>
        <Button>
          <Wallet className="h-4 w-4 mr-2" />
          Request Payout
        </Button>
      </div>

      {/* Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-6 bg-gray-900 text-white">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-400 text-sm">Available Balance</p>
              <h3 className="text-3xl font-bold mt-2">$2,450.50</h3>
            </div>
            <div className="p-3 bg-white/10 rounded-xl">
              <Wallet className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="mt-6 pt-6 border-t border-white/10 flex justify-between items-center">
            <span className="text-sm text-gray-400">Next payout: Oct 30</span>
            <Button size="sm" variant="secondary" className="bg-white text-gray-900 hover:bg-gray-100">
              Withdraw
            </Button>
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm">Total Earnings (Oct)</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">$12,450</h3>
            </div>
            <div className="p-3 bg-green-50 rounded-xl">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-6 flex items-center text-sm text-green-600 font-medium">
            <ArrowUpRight className="h-4 w-4 mr-1" />
            +15% from last month
          </div>
        </Card>

        <Card className="p-6">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-gray-500 text-sm">Platform Fees Paid</p>
              <h3 className="text-3xl font-bold text-gray-900 mt-2">$425.50</h3>
            </div>
            <div className="p-3 bg-orange-50 rounded-xl">
              <CreditCard className="h-6 w-6 text-primary" />
            </div>
          </div>
          <p className="mt-6 text-sm text-gray-500">Fixed $0.50 per order</p>
        </Card>
      </div>

      {/* Transactions Table */}
      <Card className="overflow-hidden">
        <div className="p-6 border-b border-gray-100 flex justify-between items-center">
          <h3 className="font-bold text-gray-900">Recent Transactions</h3>
          <div className="flex gap-3">
            <Button variant="outline" size="sm">
              Filter
            </Button>
            <Button variant="outline" size="sm">
              <Download className="h-4 w-4 mr-2" />
              Export CSV
            </Button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 text-gray-500 font-medium">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Transaction ID</th>
                <th className="px-6 py-4">Order ID</th>
                <th className="px-6 py-4">Amount</th>
                <th className="px-6 py-4">Fee</th>
                <th className="px-6 py-4">Net</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {transactions.map(trx => <tr key={trx.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 text-gray-500">{trx.date}</td>
                  <td className="px-6 py-4 font-medium text-gray-900">
                    {trx.id}
                  </td>
                  <td className="px-6 py-4 text-primary hover:underline cursor-pointer">
                    {trx.orderId}
                  </td>
                  <td className="px-6 py-4 text-gray-900">
                    ${trx.amount.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 text-red-500">
                    -${trx.fee.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 font-bold text-green-600">
                    ${trx.net.toFixed(2)}
                  </td>
                  <td className="px-6 py-4">
                    <Badge variant={trx.status === 'paid' ? 'success' : trx.status === 'pending' ? 'warning' : 'destructive'}>
                      {trx.status.toUpperCase()}
                    </Badge>
                  </td>
                  <td className="px-6 py-4">
                    <Button variant="ghost" size="sm" className="text-gray-400 hover:text-primary">
                      Details
                    </Button>
                  </td>
                </tr>)}
            </tbody>
          </table>
        </div>
      </Card>
    </div>;
}