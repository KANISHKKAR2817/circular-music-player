import React from 'react';
import { RotateCw, CheckCircle2, Info, Zap, X } from 'lucide-react';

export interface ToastMessage {
  id: string;
  type: 'wrap' | 'enqueue' | 'dequeue' | 'priority' | 'favorite' | 'info';
  title: string;
  detail?: string;
}

interface ToastContainerProps {
  toasts: ToastMessage[];
  onDismiss: (id: string) => void;
}

export const ToastContainer: React.FC<ToastContainerProps> = ({ toasts, onDismiss }) => {
  return (
    <div className="fixed top-20 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none">
      {toasts.map(t => {
        const isWrap = t.type === 'wrap';
        return (
          <div
            key={t.id}
            onClick={() => onDismiss(t.id)}
            className={`pointer-events-auto flex items-start gap-3 p-3.5 rounded-2xl border shadow-2xl backdrop-blur-xl animate-toast-in cursor-pointer ${
              isWrap
                ? 'bg-amber-950/90 text-amber-100 border-amber-400/50'
                : t.type === 'enqueue'
                ? 'bg-cyan-950/90 text-cyan-100 border-cyan-400/40'
                : t.type === 'priority'
                ? 'bg-amber-950/85 text-amber-100 border-amber-500/40'
                : 'bg-slate-900/95 text-slate-100 border-white/[0.1]'
            }`}
          >
            <div className="shrink-0 mt-0.5">
              {isWrap ? (
                <RotateCw className="w-4 h-4 text-amber-300" />
              ) : t.type === 'enqueue' ? (
                <CheckCircle2 className="w-4 h-4 text-cyan-300" />
              ) : t.type === 'priority' ? (
                <Zap className="w-4 h-4 text-amber-300" />
              ) : (
                <Info className="w-4 h-4 text-cyan-300" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h5 className="text-xs font-semibold leading-snug">{t.title}</h5>
              {t.detail && (
                <p className="text-[11px] opacity-80 mt-0.5 leading-tight">
                  {t.detail}
                </p>
              )}
            </div>

            <button
              onClick={(e) => {
                e.stopPropagation();
                onDismiss(t.id);
              }}
              className="text-slate-400 hover:text-white shrink-0"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
