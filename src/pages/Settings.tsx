import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Tabs } from '../components/ui/Tabs';
import { Bell, Lock, User, Globe, Moon } from 'lucide-react';
export function Settings() {
  const [activeTab, setActiveTab] = useState('account');
  const tabs = [{
    id: 'account',
    label: 'Account'
  }, {
    id: 'security',
    label: 'Security'
  }, {
    id: 'notifications',
    label: 'Notifications'
  }, {
    id: 'preferences',
    label: 'Preferences'
  }];
  return <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Settings</h1>

      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {activeTab === 'account' && <Card className="p-6 space-y-6">
          <div className="flex items-center gap-4 pb-6 border-b border-gray-100">
            <div className="h-16 w-16 rounded-full bg-gray-200 flex items-center justify-center text-xl font-bold text-gray-500">
              OL
            </div>
            <div>
              <h3 className="font-bold text-gray-900">Orlando Laurentius</h3>
              <p className="text-sm text-gray-500">
                Owner • orlando@reztro.com
              </p>
            </div>
            <Button variant="outline" className="ml-auto">
              Change Avatar
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input label="First Name" defaultValue="Orlando" />
            <Input label="Last Name" defaultValue="Laurentius" />
            <Input label="Email Address" defaultValue="orlando@reztro.com" disabled />
            <Input label="Phone Number" defaultValue="+1 (555) 987-6543" />
          </div>

          <div className="pt-4 flex justify-end">
            <Button>Save Changes</Button>
          </div>
        </Card>}

      {activeTab === 'security' && <Card className="p-6 space-y-6">
          <div>
            <h3 className="font-bold text-gray-900 mb-4">Change Password</h3>
            <div className="space-y-4 max-w-md">
              <Input label="Current Password" type="password" />
              <Input label="New Password" type="password" />
              <Input label="Confirm New Password" type="password" />
            </div>
            <Button className="mt-4">Update Password</Button>
          </div>

          <div className="pt-6 border-t border-gray-100">
            <h3 className="font-bold text-gray-900 mb-4">
              Two-Factor Authentication
            </h3>
            <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div>
                <p className="font-medium text-gray-900">
                  Protect your account with 2FA
                </p>
                <p className="text-sm text-gray-500">
                  Add an extra layer of security to your account.
                </p>
              </div>
              <Button variant="outline">Enable 2FA</Button>
            </div>
          </div>
        </Card>}

      {activeTab === 'notifications' && <Card className="p-6 space-y-6">
          <h3 className="font-bold text-gray-900">Email Notifications</h3>
          <div className="space-y-4">
            {['New order received', 'Order cancelled by customer', 'New review posted', 'Low stock alert', 'Weekly performance report'].map((item, i) => <div key={i} className="flex items-center justify-between py-2">
                <span className="text-gray-700">{item}</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input type="checkbox" className="sr-only peer" defaultChecked />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                </label>
              </div>)}
          </div>
        </Card>}

      {activeTab === 'preferences' && <Card className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Language
              </label>
              <select className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:ring-2 focus:ring-primary focus:border-primary">
                <option>English (US)</option>
                <option>Spanish</option>
                <option>French</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Timezone
              </label>
              <select className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:ring-2 focus:ring-primary focus:border-primary">
                <option>Pacific Time (US & Canada)</option>
                <option>Eastern Time (US & Canada)</option>
                <option>UTC</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Currency
              </label>
              <select className="w-full rounded-lg border border-gray-300 p-2.5 text-sm focus:ring-2 focus:ring-primary focus:border-primary">
                <option>USD ($)</option>
                <option>EUR (€)</option>
                <option>GBP (£)</option>
              </select>
            </div>
          </div>
        </Card>}
    </div>;
}