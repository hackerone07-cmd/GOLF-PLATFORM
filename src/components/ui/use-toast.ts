'use client';
import { useState, useCallback } from 'react';

type ToastVariant = 'default' | 'destructive';

interface Toast {
  id: string;
  title?: string;
  description?: string;
  variant?: ToastVariant;
}

let toastIdCounter = 0;
const listeners: Array<(toasts: Toast[]) => void> = [];
let memoryToasts: Toast[] = [];

function dispatch(toasts: Toast[]) {
  memoryToasts = toasts;
  listeners.forEach(l => l(toasts));
}

export function toast(opts: Omit<Toast, 'id'>) {
  const id = String(++toastIdCounter);
  dispatch([...memoryToasts, { ...opts, id }]);
  setTimeout(() => {
    dispatch(memoryToasts.filter(t => t.id !== id));
  }, 4000);
}

export function useToast() {
  const [toasts, setToasts] = useState<Toast[]>(memoryToasts);

  const subscribe = useCallback(() => {
    listeners.push(setToasts);
    return () => {
      const idx = listeners.indexOf(setToasts);
      if (idx > -1) listeners.splice(idx, 1);
    };
  }, []);

  // Subscribe on mount
  useState(subscribe);

  const dismiss = useCallback((id: string) => {
    dispatch(memoryToasts.filter(t => t.id !== id));
  }, []);

  return { toasts, dismiss };
}
