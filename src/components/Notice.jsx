import { useEffect } from 'react';
import { useAuth } from '../context/AuthContext';

function Notice() {
  const { notice, dismissNotice } = useAuth();

  // Hide the message by itself after 5 seconds
  useEffect(() => {
    if (!notice) {
      return;
    }

    const timer = setTimeout(dismissNotice, 5000);
    return () => clearTimeout(timer);
  }, [notice, dismissNotice]);

  if (!notice) {
    return null;
  }

  return (
    <div className={`notice notice-${notice.type}`} role="status">
      <span>{notice.text}</span>
      <button onClick={dismissNotice} className="notice-close" aria-label="Dismiss message">
        ×
      </button>
    </div>
  );
}

export default Notice;