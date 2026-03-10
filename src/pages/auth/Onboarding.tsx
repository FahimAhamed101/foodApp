import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
import { Progress } from '../../components/ui/Progress';
import { Upload, Clock, MapPin, CheckCircle } from 'lucide-react';
export function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [cuisineType, setCuisineType] = useState('');
  const [selectedState, setSelectedState] = useState('');
  const totalSteps = 4;
  const handleNext = () => {
    if (step < totalSteps) {
      setStep(step + 1);
    } else {
      navigate('/');
    }
  };
  return <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center p-4 py-12">
      <div className="w-full max-w-2xl mb-8">
        <div className="flex justify-between text-sm font-medium text-gray-500 mb-2">
          <span>
            Step {step} of {totalSteps}
          </span>
          <span>{Math.round(step / totalSteps * 100)}% Completed</span>
        </div>
        <Progress value={step / totalSteps * 100} className="h-2" />
      </div>

      <Card className="w-full max-w-2xl p-8">
        {step === 1 && <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="h-16 w-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Upload className="h-8 w-8 text-primary" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Restaurant Profile
              </h2>
              <p className="text-gray-500 mt-2">
                Let's start with the basics of your restaurant
              </p>
            </div>

            <div className="space-y-6">
              <div className="flex justify-center">
                <div className="h-32 w-32 rounded-full border-2 border-dashed border-gray-300 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors">
                  <Upload className="h-8 w-8 text-gray-400 mb-2" />
                  <span className="text-xs text-gray-500">Upload Logo</span>
                </div>
              </div>
              <Input label="Restaurant Description" placeholder="Tell customers about your food..." />
              <Select label="Cuisine Type" options={[{
            value: 'italian',
            label: 'Italian'
          }, {
            value: 'asian',
            label: 'Asian'
          }, {
            value: 'mexican',
            label: 'Mexican'
          }, {
            value: 'american',
            label: 'American'
          }]} value={cuisineType} onChange={setCuisineType} />
            </div>
          </div>}

        {step === 2 && <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="h-16 w-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">
                Location & Tax
              </h2>
              <p className="text-gray-500 mt-2">
                Where can customers pick up their orders?
              </p>
            </div>

            <div className="space-y-6">
              <Input label="Street Address" placeholder="123 Main St" />
              <div className="grid grid-cols-2 gap-4">
                <Input label="City" placeholder="Food City" />
                <Select label="State" options={[{
              value: 'CA',
              label: 'California'
            }, {
              value: 'NY',
              label: 'New York'
            }, {
              value: 'TX',
              label: 'Texas'
            }]} value={selectedState} onChange={setSelectedState} />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input label="Zip Code" placeholder="90210" />
                <Input label="Sales Tax Rate (%)" placeholder="7.25" type="number" />
              </div>
            </div>
          </div>}

        {step === 3 && <div className="space-y-6">
            <div className="text-center mb-8">
              <div className="h-16 w-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Pickup Hours</h2>
              <p className="text-gray-500 mt-2">
                When can customers pick up surplus food?
              </p>
            </div>

            <div className="space-y-4">
              {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'].map(day => <div key={day} className="flex items-center gap-4 p-3 border border-gray-100 rounded-lg">
                    <div className="w-24 font-medium text-gray-900">{day}</div>
                    <div className="flex-1 grid grid-cols-2 gap-3">
                      <input type="time" className="rounded-md border-gray-300 text-sm" defaultValue="14:00" />
                      <input type="time" className="rounded-md border-gray-300 text-sm" defaultValue="20:00" />
                    </div>
                    <label className="flex items-center">
                      <input type="checkbox" defaultChecked className="rounded text-primary focus:ring-primary" />
                      <span className="ml-2 text-sm text-gray-500">Open</span>
                    </label>
                  </div>)}
            </div>
          </div>}

        {step === 4 && <div className="space-y-6 text-center">
            <div className="h-24 w-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6 animate-in zoom-in duration-300">
              <CheckCircle className="h-12 w-12 text-green-600" />
            </div>
            <h2 className="text-3xl font-bold text-gray-900">
              You're All Set!
            </h2>
            <p className="text-gray-500 max-w-md mx-auto">
              Your restaurant profile is ready. You can now start adding surplus
              food items to your menu and accepting orders.
            </p>
          </div>}

        <div className="mt-8 pt-8 border-t border-gray-100 flex justify-between">
          {step > 1 && <Button variant="outline" onClick={() => setStep(step - 1)}>
              Back
            </Button>}
          <Button onClick={handleNext} className={step === 1 ? 'ml-auto' : ''}>
            {step === totalSteps ? 'Go to Dashboard' : 'Continue'}
          </Button>
        </div>
      </Card>
    </div>;
}
