import { createContext, useContext, useState, useCallback, useMemo } from "react";
import Toast from "../components/Toast";

const ToastContext = createContext();

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) throw new Error("useToast must be used within ToastProvider");
  return context;
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const showToast = useCallback((message, type = "success", duration = 3000, action = null) => {
    const id = Date.now();
    
  
    setToasts((prev) => [...prev, { id, message, type, duration, action }]);

    if (!action && duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, [removeToast]);

  const success = useCallback((msg, dur) => showToast(msg, "success", dur), [showToast]);
  const error = useCallback((msg, dur) => showToast(msg, "error", dur), [showToast]);
  const info = useCallback((msg, dur, action) => showToast(msg, "info", dur, action), [showToast]);

  const value = useMemo(() => ({ 
    showToast, success, error, info 
  }), [showToast, success, error, info]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="toast-container" style={{
        position: 'fixed',
        top: '20px',
        right: '20px',
        zIndex: 9999,
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}>
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            {...toast}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </ToastContext.Provider>
  );
};