import React, { useState } from 'react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Select } from '../components/ui/Select';
import { AlertTriangle, Save } from 'lucide-react';
export function TaxSettings() {
  const [selectedState, setSelectedState] = useState('CA');
  const states = [{
    value: 'CA',
    label: 'California'
  }, {
    value: 'NY',
    label: 'New York'
  }, {
    value: 'TX',
    label: 'Texas'
  }, {
    value: 'FL',
    label: 'Florida'
  }];
  return <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Tax Settings</h1>
        <Button>
          <Save className="h-4 w-4 mr-2" />
          Save Changes
        </Button>
      </div>

      <Card className="p-6 border-l-4 border-l-orange-500">
        <div className="flex gap-4">
          <div className="p-2 bg-orange-100 rounded-lg h-fit">
            <AlertTriangle className="h-6 w-6 text-orange-600" />
          </div>
          <div>
            <h3 className="font-bold text-gray-900">
              Important Tax Information
            </h3>
            <p className="text-sm text-gray-600 mt-1">
              Please ensure your tax settings are accurate based on your
              restaurant's physical location. Food Saver automatically
              calculates sales tax based on these settings, but you are
              responsible for remitting taxes to the appropriate authorities.
            </p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold text-gray-900 mb-6">Location & Tax Rate</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <Select label="State / Province" options={states} value={selectedState} onChange={setSelectedState} />
            <Input label="Zip / Postal Code" placeholder="90210" />
          </div>
          <div className="space-y-4">
            <Input label="City" placeholder="Beverly Hills" />
            <Input label="Sales Tax Rate (%)" placeholder="7.25" type="number" />
          </div>
        </div>

        <div className="mt-8 pt-8 border-t border-gray-100">
          <h4 className="font-medium text-gray-900 mb-4">
            Tax Calculation Preview
          </h4>
          <div className="bg-gray-50 p-6 rounded-xl space-y-3 max-w-md">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Sample Item Price</span>
              <span className="font-medium">$10.00</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Sales Tax (7.25%)</span>
              <span className="font-medium">$0.73</span>
            </div>
            <div className="pt-3 border-t border-gray-200 flex justify-between font-bold">
              <span>Total Customer Pays</span>
              <span>$10.73</span>
            </div>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <h3 className="font-bold text-gray-900 mb-6">Tax Reports</h3>
        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg mb-4">
          <div>
            <h4 className="font-medium text-gray-900">
              Monthly Tax Report (September 2023)
            </h4>
            <p className="text-sm text-gray-500">Generated on Oct 1, 2023</p>
          </div>
          <Button variant="outline" size="sm">
            Download PDF
          </Button>
        </div>
        <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
          <div>
            <h4 className="font-medium text-gray-900">
              Quarterly Tax Summary (Q3 2023)
            </h4>
            <p className="text-sm text-gray-500">Generated on Oct 1, 2023</p>
          </div>
          <Button variant="outline" size="sm">
            Download PDF
          </Button>
        </div>
      </Card>
    </div>;
}