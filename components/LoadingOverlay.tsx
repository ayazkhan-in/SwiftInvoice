import React from 'react';
import { Sparkles, Loader2 } from 'lucide-react';

interface LoadingOverlayProps {
  message: string;
}

export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message }) => {
  return (
    <div className="fixed inset-0 z-50 bg-white/80 backdrop-blur-md flex flex-col items-center justify-center">
      <div className="relative">
        <div className="w-24 h-24 rounded-full border-4 border-emerald-100 border-t-emerald-600 animate-spin" />
        <div className="absolute inset-0 flex items-center justify-center text-emerald-600">
          <Sparkles size={32} className="animate-pulse" />
        </div>
      </div>
      <div className="mt-8 text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-800 animate-pulse">{message}</h2>
        <p className="text-gray-500 flex items-center justify-center gap-2">
          <Loader2 size={16} className="animate-spin" />
          Our AI is scanning your invoice details...
        </p>
      </div>
    </div>
  );
};