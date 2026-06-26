import React, { useEffect, useState } from 'react';
import styles from './GameStartOverlay.module.css';
import { Trophy } from 'lucide-react';

interface Props {
  players: { id: string; name: string }[];
  myId: string | null;
  onDone: () => void;
}

export const GameStartOverlay: React.FC<Props> = ({ players, myId, onDone }) => {
  const [fading, setFading] = useState(false);
  const [count, setCount] = useState(3);

  useEffect(() => {
    const cInterval = setInterval(() => {
      setCount(c => {
        if (c <= 1) {
          clearInterval(cInterval);
          setFading(true);
          setTimeout(onDone, 800);
          return 0;
        }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(cInterval);
  }, []);

  return (
    <div className={`${styles.overlay} ${fading ? styles.fadeOut : ''}`}>
      <div className={styles.title}>⚔️ Partida Iniciada!</div>
      <div className={styles.subtitle}>Que vença o melhor gestor</div>

      <div className={styles.playerList}>
        {players.map(p => (
          <div key={p.id} className={styles.playerItem}>
            <Trophy size={18} color="#fcd34d" />
            {p.name}
            {p.id === myId && <span className={styles.youBadge}>Você</span>}
          </div>
        ))}
      </div>

      <div className={styles.countdown}>
        {count > 0 ? `Começa em ${count}...` : 'Boa sorte!'}
      </div>
    </div>
  );
};
