import React, { createContext, useContext, useState, useCallback } from 'react';

export const ToastContext = createContext();

export const useToast = () => useContext(ToastContext);

let toastId = 0;

/**
 * Toast notification context provider.
 * Usage: const { showToast } = useToast();
 * showToast('Message', 'success' | 'error' | 'info' | 'warning')
 */
export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'info', duration = 4000) => {
    const id = ++toastId;
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, duration);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
};

const typeConfig = {
  success: { bg: 'rgba(16, 185, 129, 0.15)', border: 'rgba(16, 185, 129, 0.3)', icon: '✅', color: '#10b981' },
  error:   { bg: 'rgba(239, 68, 68, 0.15)',  border: 'rgba(239, 68, 68, 0.3)',  icon: '❌', color: '#ef4444' },
  warning: { bg: 'rgba(245, 158, 11, 0.15)', border: 'rgba(245, 158, 11, 0.3)', icon: '⚠️', color: '#f59e0b' },
  info:    { bg: 'rgba(59, 130, 246, 0.15)',  border: 'rgba(59, 130, 246, 0.3)',  icon: 'ℹ️', color: '#3b82f6' },
};

const ToastContainer = ({ toasts, onRemove }) => (
  <div style={{
    position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
    display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'flex-end',
    pointerEvents: 'none',
  }}>
    {toasts.map(toast => (
      <Toast key={toast.id} toast={toast} onRemove={onRemove} />
    ))}
  </div>
);

const Toast = ({ toast, onRemove }) => {
  const cfg = typeConfig[toast.type] || typeConfig.info;
  return (
    <div
      onClick={() => onRemove(toast.id)}
      style={{
        pointerEvents: 'auto',
        background: cfg.bg,
        border: `1px solid ${cfg.border}`,
        borderRadius: 12,
        padding: '12px 18px',
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        maxWidth: 360,
        backdropFilter: 'blur(12px)',
        boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
        cursor: 'pointer',
        animation: 'slideInRight 0.3s ease',
      }}
    >
      <span style={{ fontSize: 16 }}>{cfg.icon}</span>
      <span style={{ color: '#fff', fontSize: 14, fontWeight: 500, flex: 1 }}>{toast.message}</span>
      <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: 18, lineHeight: 1 }}>×</span>
    </div>
  );
};
