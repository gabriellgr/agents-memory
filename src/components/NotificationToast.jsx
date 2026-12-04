import React, { useEffect } from 'react';

export default function NotificationToast({ message, type = 'success', onClose }) {
  useEffect(() => {
    if (!message) return;
    const timer = setTimeout(() => {
      onClose();
    }, 4000);
    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const isSuccess = type === 'success';
  const isError = type === 'error';

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-bounce-short">
      <div className={`px-4 py-3 rounded border font-mono text-xs shadow-2xl flex items-center space-x-3 backdrop-blur-md ${
        isSuccess 
          ? 'bg-[#0d1f17]/95 border-[#10b981] text-[#34d399]'
          : isError
            ? 'bg-[#291212]/95 border-[#ef4444] text-[#f87171]'
            : 'bg-[#1c1917]/95 border-[#f59e0b] text-[#fbbf24]'
      }`}>
        <span className="font-bold text-sm">
          {isSuccess ? '[OK]' : isError ? '[ERR]' : '[WARN]'}
        </span>
        <div className="text-xs">
          <p className="font-semibold text-[#e6edf3]">{message.title || 'Sistema Orchestrator'}</p>
          <p className="text-[11px] opacity-90">{message.text || message}</p>
        </div>
        <button
          onClick={onClose}
          className="ml-2 text-[#8b949e] hover:text-[#e6edf3] p-1 rounded hover:bg-[#ffffff]/10"
        >
          ✕
        </button>
      </div>
    </div>
  );
}
