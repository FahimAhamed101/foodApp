import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Select } from '../../components/ui/Select';
export function SignUp() {
  const navigate = useNavigate();
  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/onboarding');
  };
  return <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-center items-center p-4 py-12">
      <div className="mb-8 text-center">
        <div className="h-12 w-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
          <div className="h-4 w-4 bg-white rounded-full" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Create Account</h1>
        <p className="text-gray-500 mt-2">Start selling surplus food today</p>
      </div>

      <Card className="w-full max-w-md p-8">
        <form onSubmit={handleSignUp} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input label="First Name" placeholder="John" required />
            <Input label="Last Name" placeholder="Doe" required />
          </div>

          <Input label="Restaurant Name" placeholder="Joe's Pizza" required />

          <Input label="Email Address" type="email" placeholder="name@restaurant.com" required />

          <Input label="Phone Number" type="tel" placeholder="(555) 123-4567" required />

          <Input label="Password" type="password" placeholder="••••••••" required />

          <div className="flex items-start">
            <input id="terms" name="terms" type="checkbox" className="h-4 w-4 mt-1 rounded border-gray-300 text-primary focus:ring-primary" required />
            <label htmlFor="terms" className="ml-2 block text-sm text-gray-500">
              I agree to the{' '}
              <a href="#" className="text-primary hover:underline">
                Terms of Service
              </a>{' '}
              and{' '}
              <a href="#" className="text-primary hover:underline">
                Privacy Policy
              </a>
            </label>
          </div>

          <Button type="submit" className="w-full" size="lg">
            Create Account
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:text-primary/80">
            Sign in
          </Link>
        </div>
      </Card>
    </div>;
}