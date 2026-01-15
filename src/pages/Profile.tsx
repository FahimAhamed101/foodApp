import React from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Avatar } from '../components/ui/Avatar';
import { Camera, MapPin, Phone, Mail, Clock } from 'lucide-react';
export function Profile() {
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
                <img src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=500&auto=format&fit=crop&q=60" alt="Restaurant Logo" className="h-full w-full object-cover" />
              </div>
              <button className="absolute bottom-0 right-0 p-2 bg-primary text-white rounded-full shadow-lg hover:bg-primary/90 transition-colors">
                <Camera className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-3">
              <Button variant="outline">Preview Public Page</Button>
              <Button>Save Changes</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Basic Information
                </h3>
                <div className="space-y-4">
                  <Input label="Restaurant Name" defaultValue="Reztro Italian Kitchen" />
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Description
                    </label>
                    <textarea className="w-full rounded-lg border border-gray-300 p-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary h-32 resize-none" defaultValue="Authentic Italian cuisine made with love and fresh ingredients. We specialize in handmade pasta and wood-fired pizzas." />
                  </div>
                  <Input label="Cuisine Type" defaultValue="Italian, Pizza, Pasta" />
                </div>
              </div>

              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Contact Details
                </h3>
                <div className="space-y-4">
                  <Input label="Phone Number" defaultValue="+1 (555) 123-4567" icon={<Phone className="h-4 w-4" />} />
                  <Input label="Email Address" defaultValue="contact@reztro.com" icon={<Mail className="h-4 w-4" />} />
                  <Input label="Website" defaultValue="https://reztro.com" />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Location
                </h3>
                <div className="space-y-4">
                  <Input label="Street Address" defaultValue="123 Restaurant Row" icon={<MapPin className="h-4 w-4" />} />
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="City" defaultValue="Food City" />
                    <Input label="State" defaultValue="CA" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <Input label="Zip Code" defaultValue="90210" />
                    <Input label="Country" defaultValue="United States" />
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