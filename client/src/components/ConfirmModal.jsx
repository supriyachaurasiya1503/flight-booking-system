import React from 'react';
import { AlertTriangle, LogOut } from 'lucide-react';

export default function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  danger = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 px-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-sm overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="h-1.5 bg-gradient-to-r from-brand-600 to-brand-400" />
        <div className="flex flex-col items-center gap-3 px-6 py-8 text-center">
          <span className={`flex h-12 w-12 items-center justify-center rounded-full ${danger ? 'bg-rose-50 text-rose-500' : 'bg-brand-50 text-brand-500'}`}>
            {danger ? <AlertTriangle className="h-6 w-6" /> : <LogOut className="h-6 w-6" />}
          </span>
          <h3 className="font-display text-lg font-semibold text-slate-900">{title}</h3>
          <p className="text-sm text-slate-500">{message}</p>

          <div className="mt-4 flex w-full gap-3">
            <button onClick={onCancel} className="btn-secondary flex-1 !py-2.5">{cancelLabel}</button>
            <button
              onClick={onConfirm}
              className={`flex-1 rounded-xl !py-2.5 font-semibold text-white transition ${
                danger ? 'bg-gradient-to-r from-rose-500 to-rose-400' : 'bg-gradient-to-r from-brand-600 to-brand-400'
              }`}
            >
              {confirmLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
