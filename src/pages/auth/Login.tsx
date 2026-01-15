import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
export function Login() {
  const navigate = useNavigate();
  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('/');
  };
  return <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-center items-center p-4">
      <div className="mb-8 text-center">
        <div className="h-12 w-12 bg-primary rounded-xl flex items-center justify-center mx-auto mb-4">
          <div className="h-4 w-4 bg-white rounded-full" />
        </div>
        <h1 className="text-3xl font-bold text-gray-900">Welcome Back</h1>
        <p className="text-gray-500 mt-2">Sign in to manage your restaurant</p>
      </div>

      <Card className="w-full max-w-md p-8">
        <form onSubmit={handleLogin} className="space-y-6">
          <Input label="Email Address" type="email" placeholder="name@restaurant.com" required />
          <div className="space-y-1">
            <Input label="Password" type="password" placeholder="••••••••" required />
            <div className="flex justify-end">
              <Link to="/forgot-password" class="text-sm font-medium text-primary hover:text-primary/80">
                Forgot password?
              </Link>
            </div>
          </div>

          <div className="flex items-center">
            <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-900">
              Remember me
            </label>
          </div>

          <Button type="submit" className="w-full" size="lg">
            Sign In
          </Button>
        </form>

        <div className="mt-6 text-center text-sm text-gray-500">
          Don't have an account?{' '}
          <Link to="/signup" className="font-medium text-primary hover:text-primary/80">
            Sign up
          </Link>
        </div>
      </Card>
    </div>;
}