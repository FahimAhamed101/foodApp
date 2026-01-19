import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Camera, Lock, Store } from 'lucide-react';

export function Settings() {
  const [logo, setLogo] = useState<string | null>(null);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-500">Manage your restaurant information and account security.</p>
      </div>

      {/* Restaurant Information & Logo */}
      <Card className="p-8">
        <div className="flex items-center gap-6 mb-8 pb-8 border-b border-gray-100">
          <div className="relative group">
            <div className="h-24 w-24 rounded-2xl bg-orange-50 flex items-center justify-center border-2 border-dashed border-orange-200 overflow-hidden">
              {logo ? (
                <img src={logo} alt="Restaurant Logo" className="w-full h-full object-cover" />
              ) : (
                <Store className="h-10 w-10 text-orange-300" />
              )}
            </div>
            <label className="absolute -bottom-2 -right-2 p-2 bg-primary text-white rounded-lg cursor-pointer shadow-lg hover:bg-primary/90 transition-all group-hover:scale-110">
              <Camera className="h-4 w-4" />
              <input type="file" className="hidden" onChange={handleLogoChange} accept="image/*" />
            </label>
          </div>
          <div>
            <h3 className="text-xl font-bold text-gray-900">Restaurant Logo</h3>
            <p className="text-sm text-gray-500 mt-1">
              Upload your restaurant brand logo. Recommended size: 512x512px.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <Store className="h-5 w-5 text-primary" />
            <h3 className="font-bold text-gray-900">Restaurant Details</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Restaurant Name"
              defaultValue="Reztro Delicious"
              placeholder="Enter restaurant name"
            />
            <Input
              label="Contact Email"
              defaultValue="contact@reztro.com"
              type="email"
            />
            <Input
              label="Phone Number"
              defaultValue="+1 (555) 987-6543"
            />
            <Input
              label="Restaurant Address"
              defaultValue="123 Gourmet Street, Food City, FC 12345"
            />
          </div>

          <div className="pt-4 flex justify-end">
            <Button className="px-8">Save Restaurant Info</Button>
          </div>
        </div>
      </Card>

      {/* Security - Password Change */}
      <Card className="p-8">
        <div className="flex items-center gap-2 mb-6">
          <Lock className="h-5 w-5 text-primary" />
          <h3 className="font-bold text-gray-900">Security & Password</h3>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Update your account password to maintain security.
        </p>

        <div className="max-w-md space-y-4">
          <Input label="Current Password" type="password" placeholder="••••••••" />
          <div className="grid grid-cols-1 gap-4">
            <Input label="New Password" type="password" placeholder="••••••••" />
            <Input label="Confirm New Password" type="password" placeholder="••••••••" />
          </div>

          <div className="pt-2">
            <Button variant="outline" className="w-full md:w-auto">Update Password</Button>
          </div>
        </div>
      </Card>
    </div>
  );
}