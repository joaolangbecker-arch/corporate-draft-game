import React, { useEffect, useRef, useState } from 'react';
import styles from './FloatingToast.module.css';

export interface ToastItem {
  id: string;
  value: string;
  type: 'coin' | 'point';
}

interface FloatingToastProps {
  toasts: ToastItem[];
}

export const FloatingToast: React.FC<FloatingToastProps> = ({ toasts }) => {
  return (
    <>
      {toasts.map((toast, idx) => (
        <div 
          key={toast.id} 
          className={`${styles.toast} ${styles[toast.type]}`}
          style={{ bottom: `calc(180px + ${idx * 65}px)` }}
        >
          {toast.type === 'coin' ? '🪙' : '⭐'} {toast.value}
        </div>
      ))}
    </>
  );
};

// Hook to manage toasts
export const useFloatingToasts = () => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = (value: string, type: 'coin' | 'point') => {
    const id = `${Date.now()}_${Math.random()}`;
    setToasts(prev => [...prev, { id, value, type }]);
    // Remove after animation completes
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 1500);
  };

  return { toasts, addToast };
};

// Hook to watch a numeric value and fire a toast when it increases
export const useCoinToast = (coins: number | undefined, addToast: (v: string, t: 'coin' | 'point') => void) => {
  const prevRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (prevRef.current !== undefined && coins !== undefined && coins > prevRef.current) {
      addToast(`+${coins - prevRef.current} moedas`, 'coin');
    }
    prevRef.current = coins;
  }, [coins]);
};

export const usePointToast = (points: number | undefined, addToast: (v: string, t: 'coin' | 'point') => void) => {
  const prevRef = useRef<number | undefined>(undefined);
  useEffect(() => {
    if (prevRef.current !== undefined && points !== undefined && points > prevRef.current) {
      addToast(`+${points - prevRef.current} VP`, 'point');
    }
    prevRef.current = points;
  }, [points]);
};
