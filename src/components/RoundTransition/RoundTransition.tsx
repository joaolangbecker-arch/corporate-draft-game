import React from 'react';
import styles from './RoundTransition.module.css';

interface Props {
  round: number;
}

export const RoundTransition: React.FC<Props> = ({ round }) => {
  return (
    <div className={styles.overlay}>
      <div className={styles.round}>Rodada {round}</div>
      <div className={styles.label}>
        Cartas passando
        <span className={styles.arrow}>→</span>
      </div>
    </div>
  );
};
