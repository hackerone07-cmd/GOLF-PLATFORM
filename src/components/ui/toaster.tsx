'use client';
import { useToast } from './use-toast';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 pointer-events-none">
      {toasts.map(toast => (
        <div key={toast.id}
          className={cn(
            'pointer-events-auto flex items-start gap-3 rounded-xl border px-5 py-4 shadow-2xl min-w-72 max-w-sm animate-fade-in',
            toast.variant === 'destructive'
              ? 'bg-red-950/90 border-red-500/30 text-red-200 backdrop-blur-sm'
              : 'bg-zinc-900/90 border-white/[0.1] text-white backdrop-blur-sm'
          )}>
          <div className="flex-1">
            {toast.title && <div className="font-medium text-sm">{toast.title}</div>}
            {toast.description && <div className="text-zinc-400 text-sm mt-0.5">{toast.description}</div>}
          </div>
          <button onClick={() => dismiss(toast.id)} className="text-zinc-500 hover:text-white mt-0.5">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
