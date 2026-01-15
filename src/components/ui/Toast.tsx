import React, { useEffect } from 'react';
import { CheckCircle, XCircle, AlertTriangle, Info, X } from 'lucide-react';
export type ToastVariant = 'success' | 'error' | 'warning' | 'info';
interface ToastProps {
  message: string;
  variant?: ToastVariant;
  onClose: () => void;
  duration?: number;
}
export function Toast({
  message,
  variant = 'info',
  onClose,
  duration = 3000
}: ToastProps) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);
    return () => clearTimeout(timer);
  }, [duration, onClose]);
  const variants = {
    success: {
      icon: CheckCircle,
      bg: 'bg-green-50',
      border: 'border-green-200',
      text: 'text-green-800',
      iconColor: 'text-green-500'
    },
    error: {
      icon: XCircle,
      bg: 'bg-red-50',
      border: 'border-red-200',
      text: 'text-red-800',
      iconColor: 'text-red-500'
    },
    warning: {
      icon: AlertTriangle,
      bg: 'bg-orange-50',
      border: 'border-orange-200',
      text: 'text-orange-800',
      iconColor: 'text-orange-500'
    },
    info: {
      icon: Info,
      bg: 'bg-blue-50',
      border: 'border-blue-200',
      text: 'text-blue-800',
      iconColor: 'text-blue-500'
    }
  };
  const style = variants[variant];
  const Icon = style.icon;
  return <div className={`fixed top-4 right-4 z-50 flex items-center w-full max-w-sm p-4 mb-4 rounded-lg shadow-lg border ${style.bg} ${style.border} animate-in slide-in-from-top-5 duration-300`}>
      <div className={`inline-flex items-center justify-center flex-shrink-0 w-8 h-8 rounded-lg ${style.iconColor}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className={`ml-3 text-sm font-medium ${style.text}`}>{message}</div>
      <button onClick={onClose} className={`ml-auto -mx-1.5 -my-1.5 rounded-lg focus:ring-2 p-1.5 inline-flex h-8 w-8 ${style.text} hover:bg-white/50`}>
        <X className="w-4 h-4" />
      </button>
    </div>;
}