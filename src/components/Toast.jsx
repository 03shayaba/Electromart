import React from 'react';
import { CheckCircle2, Info } from 'lucide-react';
import { useStore } from '../context/StoreContext';

export default function Toast() {
  const { toast } = useStore();
  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-4 z-50 mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-2 rounded-full border border-white/10 bg-slate-900/95 px-3.5 py-2 text-xs font-medium text-white shadow-lg backdrop-blur-md sm:inset-x-auto sm:bottom-6 sm:right-6 sm:mx-0 sm:max-w-sm sm:gap-2.5 sm:px-4 sm:py-2.5 sm:text-sm"
    >
      {isSuccess ? (
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-400 sm:h-4 sm:w-4" />
      ) : (
        <Info className="h-3.5 w-3.5 shrink-0 text-blue-400 sm:h-4 sm:w-4" />
      )}
      <span className="truncate">{toast.message}</span>
    </div>
  );
}
