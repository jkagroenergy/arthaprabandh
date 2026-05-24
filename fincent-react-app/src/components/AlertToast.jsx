import React, { useContext } from 'react';
import { AppContext } from '../context/AppContext';

export default function AlertToast() {
  const { toast } = useContext(AppContext);

  return (
    <div className={`toast ${toast.show ? 'show' : ''}`} style={{ transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)' }}>
      {toast.icon && <span className="toast-icon">{toast.icon}</span>}
      <span>{toast.message}</span>
    </div>
  );
}
