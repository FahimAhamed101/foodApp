import React, { useEffect, useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Camera, MapPin, Phone, Mail } from 'lucide-react';
import { useGetProviderProfileQuery, useUpdateProviderProfileMutation } from '../services/providerApi';

export function Profile() {
  const { data: profileData } = useGetProviderProfileQuery();
  const [updateProfile, { isLoading: isSaving }] = useUpdateProviderProfileMutation();

  const [form, setForm] = useState({
    restaurantName: 'Reztro Italian Kitchen',
    description: 'Authentic Italian cuisine made with love and fresh ingredients. We specialize in handmade pasta and wood-fired pizzas.',
    cuisineType: 'Italian, Pizza, Pasta',
    phoneNumber: '+1 (555) 123-4567',
    contactEmail: 'contact@reztro.com',
    website: 'https://reztro.com',
    address: '123 Restaurant Row',
    city: 'Food City',
    state: 'CA',
    zip: '90210',
    country: 'United States',
  });

  useEffect(() => {
    if (!profileData) return;
    setForm(prev => ({
      ...prev,
      restaurantName: profileData.restaurantName || prev.restaurantName,
      contactEmail: profileData.contactEmail || prev.contactEmail,
      phoneNumber: profileData.phoneNumber || prev.phoneNumber,
      address: profileData.restaurantAddress || prev.address,
    }));
  }, [profileData]);

  const handleSave = async () => {
    await updateProfile({
      restaurantName: form.restaurantName,
      contactEmail: form.contactEmail,
      phoneNumber: form.phoneNumber,
      restaurantAddress: form.address,
      profile: profileData?.profile || '',
    });
  };

  return <div className="max-w-4xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-900">Restaurant Profile</h1>

      {/* Header / Cover */}
      <Card className="overflow-hidden">
        <div className="h-48 bg-gradient-to-r from-orange-400 to-red-500 relative">
          <Button variant="secondary" size="sm" className="absolute bottom-4 right-4 bg-white/90 hover:bg-white">
            <Camera className="h-4 w-4 mr-2" />
            Edit Cover
          </Button>
        </div>
        <div className="px-8 pb-8">
          <div className="relative -mt-16 mb-6 flex justify-between items-end">
            <div className="relative">
              <div className="h-32 w-32 rounded-full ring-4 ring-white bg-white overflow-hidden">
                <img
                  src={profileData?.profile || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop&q=60"}
                  alt="Restaurant Logo"
                  className="h-full w-full object-cover"
                />
              </div>
              <button className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full shadow-lg hover:bg-primary/90 transition-colors">
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-3">
              <Button variant="outline">Preview Public Page</Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Basic Information
                </h3>
                <div className="space-y-4">
                  <Input
                    label="Restaurant Name"
                    value={form.restaurantName}
                    onChange={(e) => setForm(prev => ({ ...prev, restaurantName: e.target.value }))}
                  />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Description
                    </label>
                    <textarea
                      className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary h-32 resize-none"
                      value={form.description}
                      onChange={(e) => setForm(prev => ({ ...prev, description: e.target.value }))}
                    />
                  </div>
                  <Input
                    label="Cuisine Type"
                    value={form.cuisineType}
                    onChange={(e) => setForm(prev => ({ ...prev, cuisineType: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Contact Details
                </h3>
                <div className="space-y-4">
                  <Input
                    label="Phone Number"
                    value={form.phoneNumber}
                    onChange={(e) => setForm(prev => ({ ...prev, phoneNumber: e.target.value }))}
                    icon={<Phone className="h-4 w-4" />}
                  />
                  <Input
                    label="Email Address"
                    value={form.contactEmail}
                    onChange={(e) => setForm(prev => ({ ...prev, contactEmail: e.target.value }))}
                    icon={<Mail className="h-4 w-4" />}
                  />
                  <Input
                    label="Website"
                    value={form.website}
                    onChange={(e) => setForm(prev => ({ ...prev, website: e.target.value }))}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Location
                </h3>
                <div className="space-y-4">
                  <Input
                    label="Street Address"
                    value={form.address}
                    onChange={(e) => setForm(prev => ({ ...prev, address: e.target.value }))}
                    icon={<MapPin className="h-4 w-4" />}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="City"
                      value={form.city}
                      onChange={(e) => setForm(prev => ({ ...prev, city: e.target.value }))}
                    />
                    <Input
                      label="State"
                      value={form.state}
                      onChange={(e) => setForm(prev => ({ ...prev, state: e.target.value }))}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Zip Code"
                      value={form.zip}
                      onChange={(e) => setForm(prev => ({ ...prev, zip: e.target.value }))}
                    />
                    <Input
                      label="Country"
                      value={form.country}
                      onChange={(e) => setForm(prev => ({ ...prev, country: e.target.value }))}
                    />
                  </div>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Operating Hours
                </h3>
                <div className="space-y-3">
                  {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => <div key={day} className="flex items-center gap-4">
                        <span className="w-10 text-sm font-medium text-gray-700">
                          {day}
                        </span>
                        <div className="flex-1 grid grid-cols-2 gap-2">
                          <input type="time" className="rounded-md border-gray-300 text-sm" defaultValue="11:00" />
                          <input type="time" className="rounded-md border-gray-300 text-sm" defaultValue="22:00" />
                        </div>
                      </div>)}
                </div>
              </div>
            </div>
          </div>
        </div>
      </Card>
    </div>;
}
