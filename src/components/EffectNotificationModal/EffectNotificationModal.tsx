import React from 'react';
import { useGameStore } from '../../store/useGameStore';
import styles from './EffectNotificationModal.module.css';
import { Coins, Zap } from 'lucide-react';

interface Props {
  onDismiss?: () => void;
}

export const EffectNotificationModal: React.FC<Props> = ({ onDismiss }) => {
  const myId = useGameStore(state => state.myId);
  const effectNotifications = useGameStore(state => state.effectNotifications);
  const clearEffectNotification = useGameStore(state => state.clearEffectNotification);

  const myNotification = myId && effectNotifications ? effectNotifications[myId] : null;

  if (!myNotification) return null;

  const handleDismiss = () => {
    clearEffectNotification();
    if (onDismiss) onDismiss();
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        {/* Ribbon Header */}
        <div className="ribbonContainer" style={{ top: '-18px' }}>
          <div className="ribbonLeft"></div>
          <div className="ribbonFoldLeft"></div>
          <div className="ribbonFront">Efeito Ativo</div>
          <div className="ribbonFoldRight"></div>
          <div className="ribbonRight"></div>
        </div>

        <div className={styles.title} style={{ marginTop: '15px' }}>
          <Zap size={20} fill="#fcd34d" color="#12131A" strokeWidth={2} />
          {myNotification.title}
        </div>
        
        <div className={styles.message}>
          {myNotification.message}
        </div>

        {myNotification.coinsGained > 0 && (
          <div className={styles.coinsBadge}>
            <Coins size={22} fill="#fcd34d" color="#12131A" strokeWidth={2} /> +{myNotification.coinsGained}
          </div>
        )}

        <button className="chunkyBtn chunkyBtnGold" style={{ width: '100%' }} onClick={handleDismiss}>
          Continuar
        </button>
      </div>
    </div>
  );
};
