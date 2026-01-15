import React from 'react';
import { Link } from 'react-router-dom';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { ArrowLeft } from 'lucide-react';
export function ForgotPassword() {
  return <div className="min-h-screen bg-[#FAF7F2] flex flex-col justify-center items-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="mb-6">
          <Link to="/login" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-900 mb-6">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Login
          </Link>
          <h1 className="text-2xl font-bold text-gray-900">Forgot Password?</h1>
          <p className="text-gray-500 mt-2">
            Enter your email address and we'll send you a link to reset your
            password.
          </p>
        </div>

        <form className="space-y-6">
          <Input label="Email Address" type="email" placeholder="name@restaurant.com" required />

          <Button type="submit" className="w-full" size="lg">
            Send Reset Link
          </Button>
        </form>
      </Card>
    </div>;
}