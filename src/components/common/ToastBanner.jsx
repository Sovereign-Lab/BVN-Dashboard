import React, { useEffect } from 'react';

const ToastBanner = ({ type = 'success', message, onClose }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onClose();
    }, 2600);

    return () => window.clearTimeout(timer);
  }, [message, onClose]);

  const styles = {
    success: 'border-emerald-200 bg-emerald-50 text-emerald-700',
    error: 'border-rose-200 bg-rose-50 text-rose-700',
    info: 'border-sky-200 bg-sky-50 text-sky-700',
  };

  return (
    <div className={`fixed right-4 top-4 z-[70] max-w-sm rounded-xl border px-4 py-3 text-sm shadow-lg ${styles[type] || styles.info}`}>
      {message}
    </div>
  );
};

export default ToastBanner;
