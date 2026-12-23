'use client';

import React, { useState, useEffect } from 'react';
import { MessageCircle, X, Send } from 'lucide-react';

export function WhatsAppModal({
  open,
  onClose,
  initialMessage,
  customerMobile,
  onConfirmSend,
}: {
  open: boolean;
  onClose: () => void;
  initialMessage: string;
  customerMobile: string;
  onConfirmSend: (finalMessage: string) => void;
}) {
  const [message, setMessage] = useState(initialMessage);

  useEffect(() => {
    setMessage(initialMessage);
  }, [initialMessage]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50 print:hidden">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5 font-semibold">
            <MessageCircle className="w-5 h-5" />
            <span>WhatsApp Customer Receipt Preview</span>
          </div>
          <button onClick={onClose} className="p-1 rounded-lg hover:bg-white/20">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div className="text-xs text-slate-500">
            Sending to Customer Mobile: <span className="font-semibold text-slate-800">{customerMobile}</span>
          </div>

          <textarea
            rows={12}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 p-3.5 text-xs font-mono text-slate-800 focus:ring-2 focus:ring-green-500 outline-none"
          />

          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-300 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={() => onConfirmSend(message)}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-xl bg-green-600 hover:bg-green-700 text-white text-sm font-semibold shadow-sm"
            >
              <Send className="w-4 h-4" />
              Send on WhatsApp
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
